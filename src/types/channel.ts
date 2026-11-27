export type ChannelCategory = "news" | "sports" | "entertainment";

export interface Channel {
  id: string;
  name: string;
  category: ChannelCategory;
  isActive: boolean;
}

export type CreateChannelInput = Pick<Channel, "name" | "category" | "isActive">;

export function isChannelCategory(value: unknown): value is ChannelCategory {
  return value === "news" || value === "sports" || value === "entertainment";
}
