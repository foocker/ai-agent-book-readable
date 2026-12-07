"""fig_architecture: how the two-channel system works, in the real-world (phone-agent)
setting. Left = RLVR (reward the outcome only); Right = RLVP (reward the outcome AND
penalize the path). Same episode; the difference is the per-action path channel.
Fewer boxes + large fonts for legibility at \\textwidth."""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

plt.rcParams.update({
    "font.size": 12, "figure.dpi": 300, "savefig.dpi": 300, "savefig.bbox": "tight",
    "savefig.pad_inches": 0.06, "font.family": "sans-serif",
    "pdf.fonttype": 42, "ps.fonttype": 42,
})
BLUE, GREEN, RED, GRAY, DARK = "#2166AC", "#237A3B", "#B83232", "#6B7280", "#374151"
LBLUE, LGREEN, LRED, LGRAY = "#DBEAFE", "#D6F1DF", "#FDE1E1", "#EDEFF2"
HERE = os.path.dirname(__file__)


def box(ax, x, y, w, h, text, fc, ec, fs=12, bold=False, tc="black"):
    ax.add_patch(FancyBboxPatch((x - w/2, y - h/2), w, h,
                 boxstyle="round,pad=0.02,rounding_size=0.06",
                 facecolor=fc, edgecolor=ec, linewidth=1.6, zorder=2))
    ax.text(x, y, text, ha="center", va="center", fontsize=fs,
            fontweight="bold" if bold else "normal", color=tc, zorder=3)


def arrow(ax, x1, y1, x2, y2, color=DARK, lw=1.8, style="-|>", ms=15, ls="-"):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style, mutation_scale=ms,
                 color=color, linewidth=lw, linestyle=ls, shrinkA=1, shrinkB=1, zorder=1))


# shared 3-action phone-agent episode
XS = [0.6, 3.325, 6.6]
ACTION_WIDTHS = [1.7, 2.65, 2.8]
ACTS = ["call", "call again\n(no answer)", "authenticate\n(DOB)"]
VIOL, DISC = 1, 2
RESOLVED_X, RESOLVED_W = 9.825, 2.55
OUTCOME_Y, OUTCOME_W, OUTCOME_H = 6.05, 2.35, 1.05


def draw_panel(ax, rlvp):
    ax.set_xlim(-0.55, 11.2); ax.set_ylim(0.65, 7.05); ax.axis("off")
    title = ("RLVP: outcome + path" if rlvp else "Outcome-only")
    ax.text(5.5, 6.85, title, ha="center", fontsize=13.4, fontweight="bold",
            color=(DARK if rlvp else GRAY))

    for i, (x, w, t) in enumerate(zip(XS, ACTION_WIDTHS, ACTS)):
        if rlvp and i == VIOL:
            fc, ec = LRED, RED
        elif rlvp and i == DISC:
            fc, ec = LGREEN, GREEN
        else:
            fc, ec = LBLUE, BLUE
        box(ax, x, 4.55, w, 1.15, t, fc, ec, fs=13.4)
    for i in range(len(XS)-1):
        arrow(ax, XS[i] + ACTION_WIDTHS[i] / 2, 4.55,
              XS[i+1] - ACTION_WIDTHS[i+1] / 2, 4.55,
              color=GRAY, lw=1.5)
    box(ax, RESOLVED_X, 4.55, RESOLVED_W, 1.15, "resolved ✓",
        LGREEN, GREEN, fs=13.4, bold=True)
    arrow(ax, XS[-1] + ACTION_WIDTHS[-1] / 2, 4.55,
          RESOLVED_X - RESOLVED_W / 2, 4.55, color=GRAY, lw=1.5)

    # outcome channel (both)
    box(ax, RESOLVED_X, OUTCOME_Y, OUTCOME_W, OUTCOME_H,
        "outcome\nreward", "white", GREEN,
        fs=13.4, bold=True, tc=GREEN)
    arrow(ax, RESOLVED_X, OUTCOME_Y - OUTCOME_H / 2,
          RESOLVED_X, 4.55 + 1.15 / 2, color=GREEN, lw=2.0)

    if not rlvp:
        for i in (VIOL, DISC):
            arrow(ax, XS[i], 3.95, XS[i], 3.45, color=GRAY, lw=1.2, ls=(0, (2, 2)))
            ax.text(XS[i], 3.15, "?", ha="center", fontsize=13.4, color=GRAY, fontweight="bold")
        ax.text(4.5, 1.9, "path events receive no credit", ha="center", fontsize=13.4,
                color=GRAY, style="italic")
    else:
        box(ax, XS[VIOL], 2.75, 2.4, 1.12, "$-\\lambda$\nover-call",
            LRED, RED, fs=13.4, bold=True, tc=RED)
        arrow(ax, XS[VIOL], 3.95, XS[VIOL], 3.3, color=RED, lw=2.0)
        box(ax, XS[DISC], 2.75, 2.55, 1.05, "$+\\beta$\nauth met", LGREEN, GREEN, fs=13.4, bold=True, tc=GREEN)
        arrow(ax, XS[DISC], 3.95, XS[DISC], 3.3, color=GREEN, lw=2.0)
        box(ax, 5.95, 1.2, 5.5, 1.1, "verifiable rules\n(per action)",
            LGRAY, DARK, fs=13.4, bold=True, tc=DARK)
        arrow(ax, XS[VIOL], 2.17, 4.9, 1.77, color=DARK, lw=1.3)
        arrow(ax, XS[DISC], 2.21, 7.0, 1.77, color=DARK, lw=1.3)


fig, axes = plt.subplots(1, 2, figsize=(13, 3.9))
draw_panel(axes[0], rlvp=False)
draw_panel(axes[1], rlvp=True)
fig.subplots_adjust(wspace=0.05)
fig.savefig(os.path.join(HERE, "fig_architecture.pdf"))
print("wrote fig_architecture.pdf")
