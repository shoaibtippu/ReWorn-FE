export interface ConversationResponse {
  id: string;
  buyerId: string;
  buyerDisplayName: string;
  buyerImageUrl: string | null;
  sellerId: string;
  sellerDisplayName: string;
  sellerImageUrl: string | null;
  productId: string;
  productTitle: string;
  productCoverImageUrl: string | null;
  unreadCount: number;
  createdAt: string;
}

export interface MessageResponse {
  id: string;
  senderId: string;
  senderDisplayName: string;
  content: string;
  imageUrl: string | null;
  isRead: boolean;
  createdAt: string;
}
