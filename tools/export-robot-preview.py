"""Export the Gazebo concept's deployed pose as a simplified portfolio mesh.

Requires NumPy, fast-simplification, the g1_concept directory, and the
Unitree description configured by that project's G1_MODEL_DIR setting.
"""

import argparse
from collections import defaultdict
from functools import lru_cache
import json
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlparse

import fast_simplification
import numpy as np


@lru_cache(maxsize=None)
def mesh(path, budget):
    row = np.dtype([('normal', '<f4', 3), ('triangle', '<f4', (3, 3)), ('attr', '<u2')])
    with path.open('rb') as file:
        file.seek(80)
        count = int.from_bytes(file.read(4), 'little')
        if path.stat().st_size != 84 + count * row.itemsize:
            raise ValueError(f'Expected binary STL: {path}')
        corners = np.fromfile(file, dtype=row, count=count)['triangle'].reshape(-1, 3)
    points, indices = np.unique(np.round(corners, 5), axis=0, return_inverse=True)
    triangles = indices.reshape(-1, 3)
    triangles = triangles[(triangles[:, 0] != triangles[:, 1]) &
                          (triangles[:, 1] != triangles[:, 2]) & (triangles[:, 0] != triangles[:, 2])]
    if len(triangles) > budget:
        points, triangles = fast_simplification.simplify(points, triangles, target_count=budget)
    return points, triangles


def geometry(element, body):
    child = element[0]
    if child.tag == 'mesh':
        path = Path(unquote(urlparse(child.findtext('uri')).path))
        key = path.stem.lower()
        budget = (380 if key in ('head_link', 'torso_link', 'pelvis_contour_link') else 100) if body else (
            90 if key.startswith('spider_') else 58 if key == 'rotor_blade' else 14)
        points, triangles = mesh(path, budget)
        return points * np.fromstring(child.findtext('scale', '1 1 1'), sep=' '), triangles
    if child.tag == 'box':
        size = np.fromstring(child.findtext('size'), sep=' ')
        points = np.array([(x, y, z) for z in (-1, 1) for x, y in [(-1,-1),(1,-1),(1,1),(-1,1)]]) * size / 2
        triangles = [(0,2,1),(0,3,2),(4,5,6),(4,6,7),(0,1,5),(0,5,4),(1,2,6),(1,6,5),
                     (2,3,7),(2,7,6),(3,0,4),(3,4,7)]
        return points, triangles
    if child.tag == 'cylinder':
        radius, height = (float(child.findtext(name)) for name in ('radius', 'length'))
        sides = 12 if radius >= .04 else 6
        angle = 2 * np.pi * np.arange(sides) / sides
        points = [(x, y, z) for z in (-height/2, height/2) for x, y in zip(radius*np.cos(angle), radius*np.sin(angle))]
        triangles = []
        for a in range(sides):
            b = (a + 1) % sides
            triangles.extend([(a,b,b+sides),(a,b+sides,a+sides)])
        for a in range(1, sides-1):
            triangles.extend([(0,a+1,a),(sides,a+sides,a+1+sides)])
        return np.array(points), triangles
    raise ValueError(f'Unsupported geometry: {child.tag}')


def finish(rgba, body):
    r, g, b, _ = map(float, rgba.split())
    if r > 1.6 * g:
        return (231, 142, 82)
    if r > 1.2 * g and g > 1.2 * b:
        return (202, 169, 109)
    if max(r,g,b) < .24:
        return (61, 77, 79)
    if max(r,g,b) < .46:
        return (98, 125, 123) if body else (130, 150, 144)
    return (221, 231, 224) if body else (190, 208, 199)


def export(study):
    sys.path.insert(0, str(study))
    import scene

    groups = defaultdict(list)
    nodes, frames, hubs = {}, [], []
    axis = [1, 2, 0]
    with TemporaryDirectory() as generated:
        scene.DESIGN = Path(generated)
        robot = scene.Scene('hybrid')
        poses = robot.poses(20.0)  # Reference pose: deployed blades before lift.
        samples = [robot.poses(i / 5) for i in range(101)]
        for i in range(4):
            motor = poses[f'hybrid_motor_{i}']
            hubs.append((motor[:3, 3] + .12 * motor[:3, 2])[axis])
        for name, visuals in robot.parts.items():
            body = name == 'g1_spider'
            match = re.match(r'(?:spider_|hybrid_(?:joint|motor|blade|carrier)_)(\d)', name)
            group = int(match[1]) + 2 if match else int(not body)
            nodes[name] = len(frames)
            inverse = np.linalg.inv(poses[name])
            frames.append([sample[name] @ inverse for sample in samples])
            for visual in visuals:
                shape = visual.find('geometry')
                uri = shape.findtext('mesh/uri', '')
                if uri.endswith(('/shaft_nut.stl', '/thrust_spacer.stl')):
                    continue  # Sub-pixel fasteners at the intended display size.
                points, triangles = geometry(shape, body)
                local = np.fromstring(visual.findtext('pose', '0 0 0 0 0 0'), sep=' ')
                frame = poses[name] @ scene.transform(local[:3], local[3:])
                world = points @ frame[:3, :3].T + frame[:3, 3]
                color = finish(visual.findtext('material/diffuse'), body)
                head = body and uri.lower().endswith('/head_link.stl')
                rotor = group - 2 if name.startswith(('hybrid_blade_', 'hybrid_carrier_')) else -1
                groups[group, color, nodes.get(name, -1), head, rotor].append((world[:, axis], triangles))

    all_points = np.concatenate([p for batches in groups.values() for p,_ in batches])
    lo, hi = all_points.min(axis=0), all_points.max(axis=0)
    center, scale = (lo + hi) / 2, 1000 / max(hi - lo)
    offsets = [(0, 0, 150), (0, 20, -140), (135, 75, 30), (-135, 75, 30),
               (150, -90, -80), (-150, -90, -80)]
    parts = []
    for (group, color, node, head, rotor), batches in sorted(groups.items()):
        lookup, vertices, faces = {}, [], []
        for points, triangles in batches:
            ids = []
            for p in np.rint((points - center) * scale).astype(int).tolist():
                key = tuple(p)
                if key not in lookup:
                    lookup[key] = len(vertices) // 3
                    vertices.extend(p)
                ids.append(lookup[key])
            for triangle in triangles:
                indices = [ids[i] for i in triangle]
                if len(set(indices)) == 3:
                    faces.extend(indices)
        if faces:
            part = dict(group=group, color=color, offset=offsets[group], v=vertices, f=faces)
            if node != -1: part['node'] = node
            if head:
                head_points = np.array(vertices).reshape(-1,3)
                part['head'] = np.rint([head_points[:,0].mean(), head_points[:,1].min(), head_points[:,2].mean()]).astype(int).tolist()
            if rotor != -1: part['rotor'] = rotor
            parts.append(part)

    def affine(matrix):
        rotation = matrix[:3, :3][np.ix_(axis, axis)]
        translation = (rotation @ center + matrix[:3, 3][axis] - center) * scale
        return np.round(np.column_stack((rotation, translation)), 3).flatten().tolist()

    return parts, [[affine(matrix) for matrix in samples] for samples in frames], np.round((np.array(hubs)-center)*scale).tolist()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('study', type=Path)
    args = parser.parse_args()
    parts, frames, hubs = export(args.study.resolve())
    lines = ',\n'.join('    ' + json.dumps(part, separators=(',', ':')) for part in parts)
    destination = Path(__file__).resolve().parents[1] / 'bench-meshes.js'
    destination.write_text('// Simplified display export. Unitree G1 mesh license: UNITREE-LICENSE.txt.\n'
                           'window.BenchMeshes = {\n  robot: { parts: [\n' + lines + '\n  ], hubs: '
                           + json.dumps(hubs, separators=(',', ':')) + ', frames: [\n'
                           + ',\n'.join('    ' + json.dumps(node, separators=(',', ':')) for node in frames)
                           + '\n  ] }\n};\n', encoding='utf-8')
    print(f'{len(parts)} batches, {sum(len(p["f"]) // 3 for p in parts)} triangles')
