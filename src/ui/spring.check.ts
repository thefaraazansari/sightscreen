// run: node src/ui/spring.check.ts
import { project, rubberband, springStep } from './spring.ts'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error(m)
}
ok(project(1000) > 98 && project(-1000) < -98, 'flick projects in its own direction')
ok(rubberband(100, 200) > 0 && rubberband(100, 200) < 100, 'resists past the edge')
let s: [number, number] = [0, -2000]
for (let i = 0; i < 120; i++) s = springStep(s[0], s[1], 200, 1 / 60)
ok(Math.abs(s[0] - 200) < 0.5 && Math.abs(s[1]) < 1, 'settles on the target')
console.log('spring ok')
