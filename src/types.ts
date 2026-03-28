export interface Channel {
  id: string;
  name: string;
  url: string;
  imageUrl: string;
  groupId?: string;
  createdAt: number;
}

export interface Group {
  id: string;
  name: string;
  imageUrl: string;
  createdAt: number;
}
