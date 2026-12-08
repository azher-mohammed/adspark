import type { Product } from './types';

/** Built-in demo product (Galaxy Projector from GadgetSnaps) — works even
 *  when a pasted link cannot be loaded, so the flow is always demonstrable. */
export const DEMO_PRODUCT: Product = {
  title: 'Galaxy Projector Night Light - Star Projector Lamp for Bedroom',
  price: 34.99,
  currency: 'USD',
  description:
    'Turn any room into a starry night sky. This galaxy projector night light projects stars and nebula clouds onto your ceiling and walls.',
  images: [
    'https://cdn.shopify.com/s/files/1/0975/8854/3785/files/S3b66f70b88554a79bcbcc6f9f8541a03m.webp?v=1795757589',
    'https://cdn.shopify.com/s/files/1/0975/8854/3785/files/S93f11a6987b8423e86f3deef7fd91d277.webp?v=1795757589',
    'https://cdn.shopify.com/s/files/1/0975/8854/3785/files/Sa985cfe851d34237af3504db7aa6e185u.webp?v=1795757590',
    'https://cdn.shopify.com/s/files/1/0975/8854/3785/files/Sb3319e6f3b32467dac89dd09569ccb40x.webp?v=1795757590',
  ],
  url: 'https://gadgetsnaps.store/products/galaxy-projector-night-light-star-projector-lamp-for-bedroom',
  vendor: 'SnapShop',
};

export const DEMO_URL = DEMO_PRODUCT.url;
