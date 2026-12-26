export type Post = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  coverImageURL: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};