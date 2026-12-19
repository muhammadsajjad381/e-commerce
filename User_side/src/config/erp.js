export const PROMO_CODES = {
  WELCOME10: {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minSubtotal: 1000,
    label: '10% off orders above Rs. 1,000',
  },
  BULK15: {
    code: 'BULK15',
    type: 'percent',
    value: 15,
    minSubtotal: 5000,
    label: '15% enterprise bulk discount (min Rs. 5,000)',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'shipping',
    value: 0,
    minSubtotal: 0,
    label: 'Free standard shipping on any order',
  },
}

export const PAKISTAN_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
]

export const WAREHOUSE_ZONES = ['WH-LHR-A1', 'WH-LHR-B2', 'WH-KHI-C1', 'WH-ISB-A3', 'WH-FSD-D1']

export const DEMO_USERS = {
  buyer: {
    id: 'usr-buyer-01',
    name: 'Ahmed Raza',
    email: 'ahmed.raza@markethub.pk',
    phone: '0301-4455667',
    role: 'buyer',
    department: 'Customer Account',
    city: 'Lahore',
    address: 'House 24-B, Block K, Gulberg II',
    storeName: null,
  },
  seller: {
    id: 'usr-seller-01',
    name: 'Bilal Tariq',
    email: 'store@markethub.pk',
    phone: '0321-8899001',
    role: 'seller',
    department: 'Vendor Operations',
    city: 'Lahore',
    address: 'Suite 12, IT Tower, Gulberg III',
    storeName: 'My Store',
  },
  admin: {
    id: 'usr-admin-01',
    name: 'Muhammad Sajjad',
    email: 'admin@markethub.pk',
    phone: '0303-2681310',
    role: 'admin',
    department: 'Enterprise Operations',
    city: 'Lahore',
    address: 'MarketHub HQ, Arfa Software Park',
    storeName: null,
  },
}
