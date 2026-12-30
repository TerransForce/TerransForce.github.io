/**
 * The MIT License (MIT)
 *
 * Copyright (c) 2012-2018 DragonBones team and other contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
// Adapted from DragonBonesJS IKConstraint._computeB (dragonbones.js 5.7.4).
// https://github.com/DragonBones/DragonBonesJS/blob/master/DragonBones/src/dragonBones/armature/Constraint.ts
// Full weight, positive scale, world-space coordinates. Return the bend
// directly to the Canvas renderer instead of writing armature matrices.
export function elbow(root, target, upper, lower, bendPositive) {
  const dX = target.x - root.x,
    dY = target.y - root.y;
  const lTT = dX * dX + dY * dY,
    lT = Math.sqrt(lTT);
  if (upper + lower <= lT || lT + lower <= upper || lT + upper <= lower) {
    const radianA = Math.atan2(dY, dX) + (lT + upper <= lower ? Math.PI : 0);
    return { x: root.x + Math.cos(radianA) * upper, y: root.y + Math.sin(radianA) * upper };
  }
  const lPP = upper * upper,
    lLL = lower * lower;
  const h = (lPP - lLL + lTT) / (2 * lTT);
  const r = Math.sqrt(Math.max(0, lPP - h * h * lTT)) / lT;
  const hX = root.x + dX * h,
    hY = root.y + dY * h;
  const rX = -dY * r,
    rY = dX * r;
  return bendPositive ? { x: hX - rX, y: hY - rY } : { x: hX + rX, y: hY + rY };
}
