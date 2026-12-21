export const treeStages = ['씨앗', '새싹', '묘목', '나무', '거목'] as const;
export type TreeStage = typeof treeStages[number];
export const treeBounds: Record<TreeStage, { width: number; height: number; center: number }> = {
  씨앗: { width: 90, height: 42, center: 670 }, 새싹: { width: 120, height: 120, center: 620 },
  묘목: { width: 230, height: 260, center: 557 }, 나무: { width: 390, height: 405, center: 485 }, 거목: { width: 780, height: 600, center: 390 },
};
