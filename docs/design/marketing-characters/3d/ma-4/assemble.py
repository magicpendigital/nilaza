# cut list: O 2D | A 3D | B 2D | C 3D | D 2D | E 3D -> seq/f_%04d.png
import shutil,os
shutil.rmtree('seq',ignore_errors=True);os.makedirs('seq',exist_ok=True)
L=[f'p2/O_{i:03d}.png' for i in range(34)]+[f'full/f_{i:04d}.png' for i in range(9,39)]+[f'p2/B_{i:03d}.png' for i in range(46)]+[f'full/f_{i:04d}.png' for i in range(83,111)]+[f'p2/D_{i:03d}.png' for i in [*range(72),71,71]]+[f'full/f_{i:04d}.png' for i in range(155,193)]
for n,p in enumerate(L,1):shutil.copyfile(p,f'seq/f_{n:04d}.png')
print(len(L))
