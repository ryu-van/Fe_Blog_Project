export interface Post{
    id: number | string;
    title: string;
    content:string;
    linkCount: number;
    image: File | null;
    status: string;
    userId: number | string;
    categoryId: number | string; 
}