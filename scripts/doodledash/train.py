"""Teaches Nib its words: a small network on 28x28 doodles (after chillshreyansh-netizen/doodle-dash, MIT; drawings from
Google's Quick, Draw!, CC BY 4.0). Reads <folder>/pix/*.u8 (pictures.mjs), writes <folder>/brain.pt and report.json.
Usage: python train.py <folder> [drawings each] [epochs]"""
import glob, json, os, sys, time
import numpy as np
import torch, torch.nn as nn, torch.nn.functional as F

D = sys.argv[1]; EACH = int(sys.argv[2]) if len(sys.argv) > 2 else 5500; EPOCHS = int(sys.argv[3]) if len(sys.argv) > 3 else 8
torch.manual_seed(7); np.random.seed(7); torch.set_num_threads(int(os.environ.get("THREADS", "3")))
files = sorted(glob.glob(f"{D}/pix/*.u8")); labels = [os.path.basename(f)[:-3].replace("_", " ") for f in files]
X, Y = [], []
for i, f in enumerate(files):
    a = np.fromfile(f, np.uint8).reshape(-1, 1, 28, 28)[:EACH]
    X.append(a); Y.append(np.full(len(a), i))
X = torch.from_numpy(np.concatenate(X)); Y = torch.from_numpy(np.concatenate(Y))
p = torch.randperm(len(X)); nval = len(X) // 20; V, T = p[:nval], p[nval:]
Xv, Yv = X[V], Y[V]
print(len(labels), "words", len(T), "train", nval, "val", flush=True)


class Net(nn.Module):
    def __init__(s, n):
        super().__init__()
        s.c1 = nn.Conv2d(1, 24, 3, padding=1); s.c2 = nn.Conv2d(24, 48, 3, padding=1)
        s.c3 = nn.Conv2d(48, 72, 3, padding=1); s.c4 = nn.Conv2d(72, 96, 3, padding=1)
        s.f1 = nn.Linear(96 * 9, 128); s.f2 = nn.Linear(128, n); s.drop = nn.Dropout(0.2)

    def forward(s, x):
        x = F.max_pool2d(F.relu(s.c1(x)), 2); x = F.max_pool2d(F.relu(s.c2(x)), 2)
        x = F.max_pool2d(F.relu(s.c4(F.relu(s.c3(x)))), 2)
        return s.f2(s.drop(F.relu(s.f1(x.flatten(1)))))


def augment(x):
    b = len(x); a = (torch.rand(b) - .5) * .5
    sx, sy = 1 / (.85 + torch.rand(b) * .2), 1 / (.85 + torch.rand(b) * .2)
    sx = torch.where(torch.rand(b) < .5, -sx, sx)
    t = (torch.rand(b, 2) - .5) * .08
    th = torch.stack([torch.stack([torch.cos(a) * sx, -torch.sin(a) * sy, t[:, 0]], 1), torch.stack([torch.sin(a) * sx, torch.cos(a) * sy, t[:, 1]], 1)], 1)
    return F.grid_sample(x, F.affine_grid(th, x.shape, align_corners=False), align_corners=False)


net = Net(len(labels)); BS = 256; steps = EPOCHS * (len(T) // BS + 1)
opt = torch.optim.AdamW(net.parameters(), 1e-3, weight_decay=1e-4); sch = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, total_steps=steps)
for ep in range(EPOCHS):
    net.train(); t = time.time(); q = T[torch.randperm(len(T))]
    for i in range(0, len(q), BS):
        j = q[i:i + BS]; loss = F.cross_entropy(net(augment(X[j].float() / 255)), Y[j], label_smoothing=.03)
        opt.zero_grad(); loss.backward(); opt.step(); sch.step()
        if ep == 0 and i % (BS * 200) == 0: print(i, round(loss.item(), 3), round(time.time() - t), flush=True)
    net.eval()
    with torch.no_grad(): out = torch.cat([net(Xv[i:i + 2048].float() / 255) for i in range(0, nval, 2048)])
    print("epoch", ep + 1, "right first time", round((out.argmax(1) == Yv).float().mean().item(), 4), round(time.time() - t), "s", flush=True)
    torch.save({"net": net.state_dict(), "labels": labels}, f"{D}/brain.pt")
C = torch.zeros(len(labels), len(labels))
for a, b in zip(Yv, out.argmax(1)): C[a, b] += 1
C = C / C.sum(1, keepdim=True)
json.dump({l: {"right": round(C[i, i].item(), 3), "mixed": [(labels[j], round(C[i, j].item(), 3)) for j in C[i].argsort(descending=True)[:4].tolist() if j != i]} for i, l in enumerate(labels)}, open(f"{D}/report.json", "w"), indent=1)
print("done")
