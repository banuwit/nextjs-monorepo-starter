export type Menu = {
  id: string;
  name: string;
  /** Page the menu opens; a menu without one only groups others. */
  path?: string;
  parentId?: string;
  isActive: boolean;
};
