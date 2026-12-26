"""Makes the front pages' moving covers (public/covers) from their photographs.

    python3 scripts/moving-covers.py thaw|floe <folder for the clips>

Needs numpy, OpenCV and ffmpeg. Everything that moves comes back to where it was after `SECONDS`,
so the clip loops. The ice behind which the name stands (.home-sky in home.css) never moves.
"""

import subprocess
import sys
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np

SECONDS, RATE, WIDTH = 12, 24, 1920
ROOT = Path(__file__).parent.parent
rng = np.random.default_rng(7)


def warp(image, x, y):
    x, y = x.astype(np.float32), y.astype(np.float32)
    moved = cv2.remap(image, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return moved if moved.ndim == 3 else moved[..., None]


def blur(image, size):
    return cv2.GaussianBlur(image, (0, 0), size)


def polygon(points, width, height):
    mask = np.zeros((height, width), np.uint8)
    cv2.fillPoly(mask, [np.int32(np.array(points) * [width, height])], 255)
    return mask


def sky_mask(photo, points, band):
    """The sky, from a rough outline of it, found to the pixel within `band` of that outline."""
    height, width = photo.shape[:2]
    rough = polygon(points, width, height)
    near = np.ones((band, band), np.uint8)
    marks = np.where(rough > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    marks[cv2.erode(rough, near, borderValue=255) > 0] = cv2.GC_FGD
    marks[cv2.dilate(rough, near) == 0] = cv2.GC_BGD
    cv2.grabCut(photo, marks, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    return ((marks == cv2.GC_FGD) | (marks == cv2.GC_PR_FGD)).astype(np.float32)


def behind(photo, sky):
    """The sky carried on behind what stands in front of it."""
    known = cv2.erode(sky, np.ones((9, 9))) > 0
    filled, weight = photo * known[..., None], known.astype(np.float32)
    plate, left = filled.copy(), ~known
    for size in (6, 14, 30, 70, 160, 360):
        total = blur(weight, size)
        ready = left & (total > 0.02)
        plate[ready] = (blur(filled, size) / np.maximum(total, 1e-4)[..., None])[ready]
        left &= ~ready
    plate[left] = photo[left]
    return plate


class Drift:
    """Clouds that move on for good: two copies, each fading out as it has gone too far."""

    def __init__(self, plate, distance, rise, contrast):
        soft = blur(plate, 60)
        self.plate = soft + (plate - soft) * contrast
        height, width = plate.shape[:2]
        self.y, self.x = np.mgrid[0:height, 0:width].astype(np.float32)
        # What is higher is nearer, and goes faster.
        self.go = distance * (1.15 - 0.6 * self.y / height)
        self.rise = rise

    def at(self, turn):
        frame = 0
        for start in (0.0, 0.5):
            way = (turn + start) % 1
            share = 1 - abs(2 * way - 1)
            share = share * share * (3 - 2 * share)
            moved = warp(self.plate, self.x - self.go * (way - 0.5), self.y - self.rise * (way - 0.5))
            frame = frame + moved * share
        return frame


class Swell:
    """The slope of a sea seen from just over it, as a sum of waves."""

    def __init__(self, width, height, horizon, lengths, heading, floor, depth):
        self.size = (width, height)
        w, h = width // 2, height // 2
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        down = np.clip((y * 2 - horizon) / (height - horizon), 0, 1) * (1 - floor) + floor
        far = 1 / down
        across = (x * 2 - width / 2) * far
        away = depth * far
        self.cos, self.sin, self.turns = [], [], []
        for length in np.geomspace(*lengths, 44):
            k = 2 * np.pi / length
            angle = heading + rng.normal(0, 0.42)
            phase = k * (np.sin(angle) * across + np.cos(angle) * away) + rng.uniform(0, 2 * np.pi)
            # A wave too fine for the pixels far off is left out there.
            step = k * abs(np.cos(angle)) * depth * (1 - floor) * far * far / (height - horizon) * 2
            seen = 1 / (1 + (step / 0.9) ** 4)
            self.cos.append((np.cos(phase) * seen).astype(np.float32))
            self.sin.append((np.sin(phase) * seen).astype(np.float32))
            self.turns.append(max(1, round(SECONDS * 0.42 * np.sqrt(120 / length))))
        self.cos, self.sin = np.array(self.cos), np.array(self.sin)
        self.turns = np.array(self.turns)

    def at(self, turn):
        angle = 2 * np.pi * self.turns * turn
        slope = np.tensordot(np.cos(angle).astype(np.float32), self.cos, 1)
        slope += np.tensordot(np.sin(angle).astype(np.float32), self.sin, 1)
        return cv2.resize(slope / np.sqrt(len(self.turns) / 2), self.size, interpolation=cv2.INTER_CUBIC)


def thaw(photo):
    height, width = photo.shape[:2]
    y, x = np.mgrid[0:height, 0:width].astype(np.float32)
    top = [(0.14, 0.63), (0.15, 0.566), (0.17, 0.541), (0.18, 0.521), (0.25, 0.502), (0.31, 0.482),
           (0.40, 0.465), (0.46, 0.449), (0.53, 0.435), (0.61, 0.434), (0.70, 0.425), (0.805, 0.431)]
    sky = sky_mask(photo.astype(np.uint8), [(0, 0), (0, 0.625), *top, (0.805, 0.52), (0.88, 0.525), (1, 0.54), (1, 0)], 15)
    clouds = Drift(behind(photo, sky), 480, 0, 2.5)
    sky = blur(sky, 1.2)[..., None]

    # Where the water starts: under the pack ice at the left, the iceberg, and the open sea.
    edge = np.interp(x[0] / width, [0, 0.145, 0.155, 0.3, 0.55, 0.66, 0.83, 0.86, 1],
                     [0.689, 0.688, 0.7, 0.7, 0.697, 0.692, 0.688, 0.668, 0.666]) * height
    sea = np.clip((y - edge - 2) / 10, 0, 1)[..., None]
    swell = Swell(width, height, 0.655 * height, (34, 330), 0.3, 0.34, 1900)
    near = np.clip((y - edge) / (height - edge), 0, 1)
    # The loose pieces of ice float over the water, each of them whole.
    pieces = np.zeros((height, width), np.float32)
    for across, down, reach in [(535, 1174, 24), (1825, 1156, 48), (1457, 1316, 44), (1243, 1252, 12), (77, 1218, 8)]:
        cv2.ellipse(pieces, (round(across / 2212 * width), round(down / 1659 * height)), (reach, reach // 3 + 4), 0, 0, 360, 1, -1)
    # One of them would float under the small print: it is taken out of the water below.
    gone = (np.abs(x - 1457 / 2212 * width) < 60) & (np.abs(y - 1316 / 1659 * height) < 40)
    # The first is at the foot of the iceberg, and the ellipse must not reach it.
    pieces *= y > edge + 6
    bare = cv2.inpaint(photo.astype(np.uint8), (pieces > 0).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
    pale = np.clip((photo.mean(axis=2) - blur(bare, 6).mean(axis=2) - 14) / 30, 0, 1)
    pieces = blur(pieces * pale * ~gone, 0.7)
    lit, dark = np.array([74, 60, 64], np.float32), np.array([46, 42, 42], np.float32)

    def frame(turn):
        slope = swell.at(turn)
        push = 1 + 3 * near
        water = warp(bare, x + slope * push * 0.5, y + slope * push)
        shade = np.tanh(slope * 0.75)[..., None]
        water = water + np.where(shade > 0, shade**2 * lit, -(shade**2) * dark) * (0.55 + 0.45 * near[..., None])
        bob = 2.5 * np.sin(2 * np.pi * (3 * turn + x / width))
        water += (warp(photo, x, y + bob) - water) * warp(pieces, x, y + bob)
        still = photo + (clouds.at(turn) - photo) * sky
        return still + (water - still) * sea

    return frame


def floe(photo):
    height, width = photo.shape[:2]
    y, x = np.mgrid[0:height, 0:width].astype(np.float32)
    ridge = [(0, 0.4545), (0.0375, 0.4405), (0.109, 0.4067), (0.159, 0.4311), (0.206, 0.4264), (0.269, 0.3889),
             (0.303, 0.3768), (0.356, 0.3721), (0.3875, 0.3655), (0.4125, 0.3393), (0.4375, 0.3187), (0.456, 0.3158),
             (0.481, 0.3243), (0.5125, 0.3374), (0.572, 0.3336), (0.594, 0.3486), (0.644, 0.3543), (0.694, 0.3383),
             (0.734, 0.373), (0.806, 0.3983), (0.856, 0.3636), (0.9, 0.3393), (0.9625, 0.2887), (1, 0.2784)]
    sky = sky_mask(photo.astype(np.uint8), [(0, 0), *ridge, (1, 0)], 13)
    clouds = Drift(behind(photo, sky), 520, -30, 1.45)
    sky = blur(sky, 3)[..., None]

    grey = blur(photo.mean(axis=2), 1)
    start = 0.478 * height
    below = np.clip((y - start) / 12, 0, 1)
    open_sea = np.clip((0.40 * width - x) / 60, 0, 1) * (y < 0.555 * height)
    dark = np.clip((78 - grey) / 34, 0, 1)
    sea = (blur(np.maximum(dark, open_sea * (grey < 105)), 1.2) * below)[..., None]
    swell = Swell(width, height, 0.46 * height, (16, 120), 0.4, 0.12, 900)
    near = np.clip((y - start) / (height - start), 0, 1)

    # Each floe rides the water as one piece, and the water between them gives.
    solid = ((grey > 72) & (y > 0.555 * height)).astype(np.uint8)
    solid = cv2.erode(solid, np.ones((5, 5), np.uint8))
    count, labels, stats, centres = cv2.connectedComponentsWithStats(solid)
    loose = np.array([0 < i and 250 < stats[i, 4] < 0.06 * width * height for i in range(count)])
    _, nearest = cv2.distanceTransformWithLabels((solid == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    lookup = np.zeros(nearest.max() + 1, np.int32)
    lookup[nearest[solid > 0]] = labels[solid > 0]
    owner = lookup[nearest]
    turns, starts = rng.integers(1, 3, (count, 2)), rng.uniform(0, 2 * np.pi, (count, 2))
    reach = np.where(loose, 0.25 + 0.75 * np.clip((centres[:, 1] - start) / (height - start), 0, 1), 0)

    def frame(turn):
        ride = np.sin(2 * np.pi * turns * turn + starts) * reach[:, None] * [16, 9]
        move = blur(ride.astype(np.float32)[owner], 4)
        slope = swell.at(turn)
        ice = warp(photo, x + move[..., 0], y + move[..., 1])
        water = warp(sea, x + move[..., 0], y + move[..., 1])
        shine = np.clip((slope - 0.55) / 1.3, 0, 1)[..., None]
        ground = ice + shine * np.array([124, 104, 92], np.float32) * water * (0.8 - 0.25 * near[..., None])
        return ground + (clouds.at(turn) - ground) * sky

    return frame


def main():
    name, folder = sys.argv[1], Path(sys.argv[2])
    photo = cv2.imread(str(ROOT / "assets" / {"thaw": "iceberg.jpg", "floe": "ice-floes.jpg"}[name]))
    height = round(photo.shape[0] * WIDTH / photo.shape[1] / 2) * 2
    photo = cv2.resize(photo, (WIDTH, height), interpolation=cv2.INTER_AREA)
    # The photograph's grain would stand still while the picture moves under it.
    photo = cv2.bilateralFilter(photo, 5, 14, 3).astype(np.float32)
    frame = {"thaw": thaw, "floe": floe}[name](photo)
    raw = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{WIDTH}x{height}", "-r", str(RATE), "-i", "-"]
    colour = ["-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart"]
    clips = [
        ["-map", "0", *colour, "-pix_fmt", "yuv420p10le", "-c:v", "libsvtav1", "-preset", "8", "-crf", "42", str(folder / f"{name}.av1.mp4")],
        ["-map", "0", *colour, "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "28", str(folder / f"{name}.mp4")],
    ]
    out = subprocess.Popen([*raw, *clips[0], *clips[1]], stdin=subprocess.PIPE)
    total = SECONDS * RATE
    # A few frames at a time: each takes some hundreds of megabytes.
    with ThreadPoolExecutor(3) as pool:
        ahead = deque()
        for i in range(total):
            ahead.append(pool.submit(frame, i / total))
            if len(ahead) == 4 or i == total - 1:
                while ahead and (len(ahead) == 4 or i == total - 1):
                    still = ahead.popleft().result() + rng.uniform(-0.5, 0.5, (height, 1, 1))
                    out.stdin.write(np.clip(still, 0, 255).round().astype(np.uint8).tobytes())
    out.stdin.close()
    sys.exit(out.wait())


if __name__ == "__main__":
    main()
