// PropBoard V1 power path + soft latch, time-step model. Calculation only, not a hardware test.
// Build and run (about 30 s):  gcc -O3 -march=native -ffast-math -fopenmp power_latch.c -o power_latch -lm && ./power_latch
//
// Models: USB -> D1 -> VSYS, battery -> Q1 -> VSYS, Q3 -> VSW -> LDO1 -> 3V3 -> ESP32,
//         button/D6/D7, D3/D4/Q2/R10, R9/C2 gate network, R8 on VBUS, leakage back through D1.
// The ESP32 is a small state machine: off, booting (GPIO1 floating), running (GPIO1 pull-up = hold), told to switch off (GPIO1 low).
#include <math.h>
#include <stdio.h>
#include <string.h>

typedef struct {
  double vbat, r8, c2, leak;      // battery V, R8 ohm, effective C2 F, D1 reverse leakage A
  int d1_silicon;                 // 0 = SS34 Schottky, 1 = M7 silicon diode
  double vth_n, vth_p;            // Q2 and Q3/Q1-type gate thresholds
  double boot, blade, blade_idle; // ESP32 boot time s, blade current A, blade idle current A
  double press, release, usb_out, off_at, crash_at, t_end;  // event times s (<0 = never)
  int start;                      // 0 = off on battery, 1 = running on battery, 2 = running on USB
} Case;
typedef struct { double vsw, vbus, v33, q2_gate, min_v33, t_off, t_q1_on; int esp, resets; } Result;
enum { OFF, BOOT, RUN, KILL };

static double knee(double x) { return x > 4 ? x : x < -4 ? 0 : (x + 4) * (x + 4) / 16; }
static double fet(double vgs, double vds, double vth, double k) {
  double ov = .05 * knee((vgs - vth) / .05);
  if (vds < 0) return k * ov * vds;
  return vds < ov ? k * (ov - vds / 2) * vds : k / 2 * ov * ov;
}
static double diode(double v, double vf, double r) { return .02 * knee((v - vf) / .02) / r; }

static Result run(Case c) {
  const double C_VBUS = 7e-6, C_VSYS = 7e-6, C_VSW = 21e-6, C_33 = 14e-6;  // 10 uF parts derated for DC bias
  const double R_BAT = .21, BOD = 2.51, dt = 4e-7;
  double vbus = 0, vsys = c.vbat, vsw = 0, v33 = 0, g3 = c.vbat, g2 = 0, n = 0, t_boot = 0;
  int esp = OFF;
  Result r = {0};
  r.min_v33 = 9; r.t_off = r.t_q1_on = -1;
  if (c.start) {
    if (c.start == 2) { vbus = 5; vsys = c.d1_silicon ? 4.1 : 4.7; g2 = 4.4; } else g2 = 2.6;
    vsw = vsys - .02; v33 = fmin(3.3, vsw - .02); g3 = 0; n = 3.1; esp = RUN;
  }
  double y = vsys;  // battery side of Q1
  for (long i = 0, steps = (long)(c.t_end / dt); i < steps; i++) {
    double t = i * dt;
    int btn = c.press >= 0 && t >= c.press && t < c.release, usb = c.start == 2 && t < c.usb_out;
    double i_usb = usb ? (5 - vbus) / .25 : 0;
    double i_d1 = c.d1_silicon ? diode(vbus - vsys, .70, .3) : diode(vbus - vsys, .25, .3);
    double i_leak = vsys > vbus ? (c.d1_silicon ? 1e-7 : c.leak) * fmin(1, (vsys - vbus) / .3) : 0;
    for (int k = 0; k < 2; k++) {
      double g = 3.6 * .05 * knee((fmax(vsys, y) - vbus - .9) / .05) + 1e-9, ib = diode(y - vsys, .62, .08);
      double gb = ib > 1e-9 ? 12.5 * fmin(1, fmax(0, ((y - vsys - .62) / .02 + 4) / 8)) : 0;
      y += ((c.vbat - y) / R_BAT - g * (y - vsys) - ib) / (1 / R_BAT + g + gb);
    }
    double i_bat = (c.vbat - y) / R_BAT;
    double i_q3 = vsys >= vsw ? fet(vsys - g3, vsys - vsw, c.vth_p, 3.6) : -diode(vsw - vsys, .62, .1);
    double i_ldo = vsw > 1.5 ? fmin(.5, fmax(0, (fmin(3.3, vsw - .02) - v33) / .35)) : 0, i_back = diode(v33 - vsw, .55, .3);
    double i_esp = v33 < .02 ? 0 : v33 < 1 ? 1e-4 : esp == OFF ? 2e-3 : esp == RUN ? .030 : .025;
    double i_blade = (esp == RUN ? c.blade : 0) * fmin(1, fmax(0, (vsw - 2.5) / .5)) + c.blade_idle * fmin(1, fmax(0, vsw - 1));
    double i_pin = esp == RUN ? (v33 - n) / 46e3 : esp == KILL ? (.03 - n) / 1e3 : 0;
    double i_d4 = diode(n - g2, .42, 1e3), i_d3 = diode(vbus - g2, .42, 1e3), i_d7 = btn ? diode(n, .45, 1e3) : 0;
    double i_d6 = btn ? diode(g3, .45, c.c2 > 1e-7 ? 3 : 100) : 0, i_q2 = fet(g2, g3, c.vth_n, c.c2 > 1e-7 ? 5 : .3);
    double i_chg = vbus > 1 ? 55e-6 * fmin(1, (vbus - 1) / 2) : 0;  // charger chip supply current with no input
    double dvsys = (i_d1 - i_leak + i_bat - i_q3 - (vsys - g3) / 100e3) / C_VSYS;
    double dvbus = (i_usb - i_d1 + i_leak - vbus / c.r8 - i_chg - i_d3) / C_VBUS;
    vsw += dt * (i_q3 - i_blade - i_ldo + i_back - vsw / 200e3) / C_VSW;
    v33 = fmax(0, v33 + dt * (i_ldo - i_esp - i_back - i_pin) / C_33);
    g3 = fmax(0, g3 + dt * ((vsys - g3) / 100e3 - i_d6 - i_q2) / (c.c2 + .7e-9) + dt * dvsys);
    g2 += dt * (i_d4 + i_d3 - g2 / 1e6) / .8e-9;
    n += dt * (i_pin - i_d4 - i_d7) / 2e-9;
    vsys += dt * dvsys; vbus += dt * dvbus;
    if (esp != OFF && v33 < BOD) { esp = OFF; r.resets++; }
    else if (esp == OFF && v33 > BOD + .2) { esp = BOOT; t_boot = t + c.boot; }
    if (esp == BOOT && t >= t_boot) esp = RUN;
    if (esp == RUN && c.off_at >= 0 && t >= c.off_at && !r.resets) esp = KILL;
    if (esp == RUN && c.crash_at >= 0 && t >= c.crash_at && t < c.crash_at + 1.5 * dt) { esp = BOOT; t_boot = t + c.boot; r.resets++; }
    if (t > 1e-4) r.min_v33 = fmin(r.min_v33, v33);
    if (c.start == 2 && t > c.usb_out && r.t_q1_on < 0 && vsys - vbus > 1.6) r.t_q1_on = t - c.usb_out;
    if (c.off_at >= 0 && t > c.off_at && vsw < 1 && r.t_off < 0) r.t_off = t;
  }
  r.vsw = vsw; r.vbus = vbus; r.v33 = v33; r.q2_gate = g2; r.esp = esp;
  return r;
}

static Case base(void) {
  Case c; memset(&c, 0, sizeof c);
  c.vbat = 3.7; c.r8 = 100e3; c.c2 = 10e-9; c.leak = 20e-6; c.vth_n = 1.05; c.vth_p = .9; c.boot = .3; c.blade_idle = .036;
  c.press = c.release = c.off_at = c.crash_at = -1; c.usb_out = 1e9; c.t_end = 1;
  return c;
}

int main(void) {
  // effective C2 for a 10 uF 10 V 0603 part under bias is taken as 6.5 uF
  struct { const char *name; double r8, c2; int d1; } V[] = {
    {"As designed (R8 100k, C2 10nF, D1 SS34)", 100e3, 10e-9, 0}, {"R8 5.1k", 5.1e3, 10e-9, 0},
    {"R8 5.1k + D1 M7", 5.1e3, 10e-9, 1}, {"R8 5.1k + D1 M7 + C2 10uF", 5.1e3, 6.5e-6, 1}};
  const char *T[] = {"0.1 s tap switches on", "0.6 s press switches on", "firmware can switch off", "keeps running after a reset",
    "off stays off, D1 leaks 20 uA", "off stays off, D1 leaks 60 uA", "USB out, blade 0.6 A, no reset"};
  enum { NV = 4, NT = 7, NC = 27 };
  const double vb[] = {3.4, 3.7, 4.15}, vn[] = {.7, 1.05, 1.45}, vp[] = {.6, .9, 1.25};
  int ok[NV][NT] = {{0}};
  #pragma omp parallel for collapse(3) schedule(dynamic)
  for (int v = 0; v < NV; v++) for (int k = 0; k < NT; k++) for (int j = 0; j < NC; j++) {
    Case c = base(); int big = V[v].c2 > 1e-6, good = 0; Result r;
    c.r8 = V[v].r8; c.c2 = V[v].c2; c.d1_silicon = V[v].d1; c.vbat = vb[j % 3]; c.vth_n = vn[j / 3 % 3]; c.vth_p = vp[j / 9];
    if (k < 2) { c.press = .005; c.release = k ? .605 : .105; c.t_end = big ? 2 : 1; r = run(c); good = r.esp == RUN && r.vsw > .85 * c.vbat; }
    if (k == 2) { c.start = 1; c.off_at = .005; c.t_end = big ? 4 : .4; r = run(c); good = r.vsw < 1 && r.esp == OFF; }
    if (k == 3) { c.start = 1; c.crash_at = .005; r = run(c); good = r.esp == RUN; }
    if (k == 4 || k == 5) { c.leak = k == 4 ? 20e-6 : 60e-6; c.t_end = 2.5; r = run(c); good = r.vsw < 1; }
    if (k == 6) { c.start = 2; c.usb_out = .01; c.blade = .6; c.t_end = .8; r = run(c); good = r.esp == RUN && !r.resets; }
    #pragma omp atomic
    ok[v][k] += good;
  }
  for (int v = 0; v < NV; v++) { printf("\n%s\n", V[v].name); for (int k = 0; k < NT; k++) printf("  %-34s %2d of %d\n", T[k], ok[v][k], NC); }
  printf("\nD1 leakage that switches the saber on by itself (Q2 threshold low / typical / high):\n");
  for (int v = 0; v < 2; v++) {
    printf("  R8 %-6s", v ? "5.1k" : "100k");
    for (int j = 0; j < 3; j++) {
      double lo = 0, hi = 1600e-6;
      for (int k = 0; k < 11; k++) { Case c = base(); c.r8 = v ? 5.1e3 : 100e3; c.vth_n = vn[j]; c.leak = (lo + hi) / 2; Result r = run(c); if (r.vsw > 1 || r.q2_gate > vn[j]) hi = c.leak; else lo = c.leak; }
      printf("  %4.0f uA", hi * 1e6);
    }
    printf("\n");
  }
  for (int v = 0; v < 2; v++) {
    Case c = base(); c.r8 = v ? 5.1e3 : 100e3; c.start = 2; c.usb_out = .01; c.blade = .5; c.vbat = 3.6; Result r = run(c);
    printf("USB unplugged, R8 %s: battery switch Q1 fully on after %.0f ms, lowest 3V3 %.2f V\n", v ? "5.1k" : "100k", r.t_q1_on * 1e3, r.min_v33);
  }
  return 0;
}
