/** The painted lands, where there are any (docs/TUSSLE-ART-PLAN.md); without one the land's own drawn colours show. */
const lands = import.meta.glob<string>('./art/lands/*.webp', { eager: true, import: 'default', query: '?url' });
export const landPicture = (id: string, small = false): string | undefined => (small ? lands[`./art/lands/${id}-800.webp`] : undefined) ?? lands[`./art/lands/${id}.webp`];
