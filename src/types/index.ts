export type SystemRole = 'Buyer' | 'Seller' | 'Admin';

export type ProductCondition = 'BrandNew' | 'LikeNew' | 'Excellent' | 'Good' | 'Fair';

export type ProductStatus = 'Draft' | 'Active' | 'Paused' | 'Sold' | 'Deleted';

export type OfferStatus =
  | 'Pending'
  | 'Countered'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn'
  | 'Expired'
  | 'Cancelled';

export interface UserProfile {
  id: string;
  displayName: string;
  username: string;
  email: string;
  bio?: string;
  imageUrl?: string;
  city?: string;
  phoneNumber?: string;
  isVerifiedSeller: boolean;
  isSuspended: boolean;
  roles: SystemRole[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentCategoryId?: string;
  isActive: boolean;
  sortOrder: number;
  subCategories?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isActive?: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  sortOrder: number;
}

export interface ProductSummary {
  id: string;
  title: string;
  price: number;
  isNegotiable: boolean;
  condition: ProductCondition;
  status: ProductStatus;
  coverImageUrl: string | null;
  imageUrls: string[];
  city: string | null;
  categoryName: string | null;
  brandName: string | null;
  sellerDisplayName: string;
  sellerId: string;
  viewCount: number;
  wishlistCount: number;
  createdAt: string;
}

export interface ProductDetail {
  id: string;
  title: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  isNegotiable: boolean;
  condition: ProductCondition;
  status: ProductStatus;
  size: string | null;
  color: string | null;
  measurements: string | null;
  defects: string | null;
  city: string | null;
  categoryId: string;
  categoryName: string | null;
  brandId: string | null;
  brandName: string | null;
  sellerId: string;
  sellerDisplayName: string;
  sellerUsername: string | null;
  sellerImageUrl: string | null;
  sellerIsVerified: boolean;
  imageUrls: string[];
  viewCount: number;
  wishlistCount: number;
  createdAt: string;
}

export interface PagedResult<T> {
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export interface LoginResponse {
  accessToken: string;
  email: string;
  userId: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
}
