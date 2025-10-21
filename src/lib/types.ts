export type ImageItem = {
  id: string;
  url: string;
  width?: number;
  height?: number;
  title?: string;
  alt?: string;
  tags?: string[];
  createdAt?: string;
  pageId?: string;  // <-- add this
};
