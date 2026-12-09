export function confirmedRemoval({ dialogOpen, sidebarPresent, hasLink, currentId, wasCurrent, targetId }) {
  return !dialogOpen && sidebarPresent && !hasLink && (!wasCurrent || currentId !== targetId);
}
