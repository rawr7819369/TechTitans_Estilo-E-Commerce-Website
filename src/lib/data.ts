import type { Product, Review, Order } from './types';

export const products: Product[] = [
  {
    id: 'prod_1',
    title: 'Linen Barong Tagalog',
    slug: 'linen-barong-tagalog',
    category: 'Men',
    images: [
      'https://placehold.co/800x1000',
      'https://placehold.co/800x1000',
      'https://placehold.co/800x1000',
    ],
    price: 120.0,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Cream', 'White'],
    stock: 50,
    description: 'A modern take on the classic Barong Tagalog, crafted from breathable linen. Perfect for formal events and warm climates.',
    specs: '100% Linen, Coconut Shell Buttons, Hand-embroidered details.',
    createdAt: '2023-10-01T12:00:00Z',
    popularity: 95,
    rating: 4.8,
    reviewCount: 25,
  },
  {
    id: 'prod_2',
    title: 'Modern Filipiniana Dress',
    slug: 'modern-filipiniana-dress',
    category: 'Women',
    images: [
      'https://placehold.co/800x1000',
      'https://placehold.co/800x1000',
    ],
    price: 180.0,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Gold', 'Black', 'Ivory'],
    stock: 30,
    description: 'Elegant Filipiniana dress with iconic butterfly sleeves, redesigned for the modern woman. Made with luxurious Piña-Silk.',
    specs: 'Piña-Silk Fabric, Hand-beaded details, Back zipper.',
    createdAt: '2023-11-15T10:00:00Z',
    popularity: 98,
    rating: 4.9,
    reviewCount: 42,
  },
  {
    id: 'prod_3',
    title: 'Kids "Munting HARI" Shirt',
    slug: 'kids-munting-hari-shirt',
    category: 'Kids',
    images: ['https://placehold.co/800x1000'],
    price: 45.0,
    sizes: ['2T', '3T', '4T', '5T'],
    colors: ['Royal Blue', 'Sunshine Yellow'],
    stock: 100,
    description: 'A comfortable and stylish shirt for your little king ("Munting Hari"). Made from soft, hypoallergenic cotton.',
    specs: '100% Organic Cotton, Non-toxic dyes.',
    createdAt: '2023-09-20T14:30:00Z',
    popularity: 85,
    rating: 4.7,
    reviewCount: 15,
  },
  {
    id: 'prod_4',
    title: 'Tboli-Inspired Bomber Jacket',
    slug: 'tboli-inspired-bomber-jacket',
    category: 'Men',
    images: [
      'https://placehold.co/800x1000',
      'https://placehold.co/800x1000',
    ],
    price: 250.0,
    sizes: ['M', 'L', 'XL'],
    colors: ['Black', 'Maroon'],
    stock: 25,
    description: 'A stylish bomber jacket featuring intricate patterns inspired by the T\'boli dreamweavers of South Cotabato.',
    specs: 'Satin-finish polyester, Ribbed cuffs and hem, Embroidered patterns.',
    createdAt: '2023-12-01T09:00:00Z',
    popularity: 92,
    rating: 4.8,
    reviewCount: 18,
  },
];

export const reviews: Review[] = [
  {
    id: 'rev_1',
    productId: 'prod_2',
    userId: 'user_1',
    userName: 'Maria Clara',
    userAvatar: 'https://i.pravatar.cc/40?u=maria',
    rating: 5,
    text: 'Absolutely stunning dress! The craftsmanship is impeccable and it felt so elegant to wear. I received so many compliments at the event. Worth every penny!',
    createdAt: '2023-11-20T18:00:00Z',
  },
  {
    id: 'rev_2',
    productId: 'prod_2',
    userId: 'user_2',
    userName: 'Juana Dela Cruz',
    userAvatar: 'https://i.pravatar.cc/40?u=juana',
    rating: 4,
    text: "Beautiful dress and the material is high quality. My only issue was that the sizing ran a little small, so I had to exchange it. The customer service was very helpful, though. Overall, I'm happy with my purchase.",
    createdAt: '2023-11-22T11:45:00Z',
  },
  {
    id: 'rev_3',
    productId: 'prod_2',
    userId: 'user_3',
    userName: 'Sofia Reyes',
    userAvatar: 'https://i.pravatar.cc/40?u=sofia',
    rating: 2,
    text: "The beading on my dress started to come off after just one wear. For the price, I expected much better quality control. It's a shame because the design is lovely, but the execution is poor.",
    createdAt: '2023-12-05T15:20:00Z',
  },
];

export const orders: Order[] = [
    {
        id: 'ord_1',
        userId: '1',
        createdAt: '2024-05-20T10:30:00Z',
        status: 'Delivered',
        total: 225.00,
        items: [
             {
                productId: 'prod_2',
                title: 'Modern Filipiniana Dress',
                price: 180.0,
                quantity: 1,
                color: 'Gold',
                size: 'M',
                image: 'https://placehold.co/800x1000'
            },
            {
                productId: 'prod_3',
                title: 'Kids "Munting HARI" Shirt',
                price: 45.0,
                quantity: 1,
                color: 'Royal Blue',
                size: '4T',
                image: 'https://placehold.co/800x1000'
            }
        ],
        shippingAddress: {
            name: 'Juan dela Cruz',
            address: '123 Rizal St, Brgy. Uno',
            city: 'Manila',
            state: 'Metro Manila',
            zip: '1000',
            country: 'Philippines'
        }
    },
    {
        id: 'ord_2',
        userId: '1',
        createdAt: '2024-06-15T14:00:00Z',
        status: 'Shipped',
        total: 120.00,
        items: [
            {
                productId: 'prod_1',
                title: 'Linen Barong Tagalog',
                price: 120.0,
                quantity: 1,
                color: 'Cream',
                size: 'L',
                image: 'https://placehold.co/800x1000'
            }
        ],
        shippingAddress: {
            name: 'Juan dela Cruz',
            address: '123 Rizal St, Brgy. Uno',
            city: 'Manila',
            state: 'Metro Manila',
            zip: '1000',
            country: 'Philippines'
        }
    }
];