import { gql } from 'graphql-tag';

export const typeDefs = gql`
  scalar Date
  scalar JSON

  enum Domain {
    AUTO
    MOTO
    BIKE
  }

  enum ProductStatus {
    DRAFT
    ACTIVE
  }

  enum Condition {
    NEW
    USED
    REFURB
  }

  type Warehouse {
    id: ID!
    name: String!
    code: String!
  }

  type Health {
    ok: Boolean!
    version: String!
  }

  type Category {
    id: ID!
    name: String!
    slug: String!
    domain: Domain!
    parentId: String
    sortOrder: Int!
    isActive: Boolean!
    children: [Category!]
  }

  type Brand {
    id: ID!
    name: String!
    slug: String!
    isActive: Boolean!
  }

  type ProductImage {
    id: ID!
    url: String!
    sortOrder: Int!
  }

  type ProductVariant {
    id: ID!
    sku: String!
    priceCents: Int!
    currency: String!
    weightGrams: Int
    attributes: JSON
    status: String!
    product: Product!
  }

  type Product {
    id: ID!
    title: String!
    slug: String!
    description: String!
    status: ProductStatus!
    condition: Condition!
    brand: Brand!
    category: Category!
    variants: [ProductVariant!]!
    images: [ProductImage!]!
    createdAt: Date!
    updatedAt: Date!
  }

  type ProductPage {
    items: [Product!]!
    total: Int!
    page: Int!
    pageSize: Int!
  }

  input ProductFilterInput {
    domain: Domain
    categoryId: String
    brandId: String
    q: String
    priceMin: Int
    priceMax: Int
  }

  input PagingInput {
    page: Int
    pageSize: Int
  }

  input SortInput {
    field: String
    dir: String # ASC | DESC
  }

  type Query {
    health: Health!
    warehouses: [Warehouse!]!
    
    categories(domain: Domain, parentId: String): [Category!]!
    brands: [Brand!]!
    products(filters: ProductFilterInput, paging: PagingInput, sort: SortInput): ProductPage!
    productBySlug(slug: String!): Product
    variantBySku(sku: String!): ProductVariant
  }

  input CategoryInput {
    id: ID
    name: String!
    slug: String!
    domain: Domain!
    parentId: String
    isActive: Boolean
  }

  input BrandInput {
    id: ID
    name: String!
    slug: String!
    isActive: Boolean
  }

  input VariantInput {
    id: ID
    sku: String!
    priceCents: Int!
    attributes: JSON
  }

  input ProductInput {
    id: ID
    title: String!
    slug: String!
    description: String!
    status: ProductStatus
    condition: Condition
    brandId: String!
    categoryId: String!
    variants: [VariantInput!]!
    images: [String!] # Simple list of URLs for now
  }

  type Mutation {
    adminUpsertCategory(input: CategoryInput!): Category!
    adminUpsertBrand(input: BrandInput!): Brand!
    adminUpsertProduct(input: ProductInput!): Product!
    
    adminAddProductImage(productId: ID!, url: String!, sortOrder: Int): ProductImage!
    adminDeleteProductImage(id: ID!): Boolean!
  }

  type InventoryItem {
    id: ID!
    warehouse: Warehouse!
    variant: ProductVariant!
    qtyOnHand: Int!
    qtyReserved: Int!
    available: Int! 
  }

  type ProductAvailability {
    totalAvailable: Int!
    inStock: Boolean!
    byWarehouse: [WarehouseAvailability!]!
  }

  type WarehouseAvailability {
    warehouseId: String!
    warehouseName: String!
    qty: Int!
  }

  enum StockMovementType {
    IN
    OUT
    ADJUST
    TRANSFER_IN
    TRANSFER_OUT
    RESERVE
    RELEASE
    COMMIT
  }

  extend type Query {
    inventoryByVariant(variantId: ID!): [InventoryItem!]!
    productAvailability(productId: ID!): ProductAvailability!
  }

  type ReservationResult {
    success: Boolean!
    reservationId: String
    expiresAt: String
  }

  input ReservationInput {
    cartId: String!
    warehouseId: String!
    items: [ReservationItemInput!]!
  }

  input ReservationItemInput {
    variantId: ID!
    qty: Int!
  }

  extend type Mutation {
    adminAdjustStock(warehouseId: ID!, variantId: ID!, delta: Int!, note: String): Boolean!
    adminTransferStock(fromWarehouseId: ID!, toWarehouseId: ID!, variantId: ID!, qty: Int!): Boolean!
    
    reserveInventory(input: ReservationInput!): ReservationResult!
  }

  type Cart {
    id: ID!
    guestSessionId: String!
    currency: String!
    status: String!
    items: [CartItem!]!
    checkoutSession: CheckoutSession
    totals: CartTotals!
  }

  type CartItem {
    id: ID!
    variant: ProductVariant!
    qty: Int!
    unitPrice: Int!
    totalPrice: Int!
    title: String!
    sku: String!
  }

  type CartTotals {
    subtotal: Int!
    itemsCount: Int!
  }

  extend type Query {
    myCart: Cart
  }

  extend type Mutation {
    addToCart(variantId: ID!, qty: Int!): Cart!
    updateCartItem(cartItemId: ID!, qty: Int!): Cart!
    removeCartItem(cartItemId: ID!): Cart!
    clearCart: Boolean!
  }

  type CheckoutSession {
    id: ID!
    cart: Cart!
    step: String!
    deliveryMethod: String
    selectedWarehouse: Warehouse
    selectedBeneficiary: Beneficiary
    selectedAddress: Address
    reservationId: String
    expiresAt: String
  }

  type Beneficiary {
    id: ID!
    fullName: String!
    phone: String
    addresses: [Address!]!
    isDefault: Boolean!
  }

  type Address {
    id: ID!
    country: String!
    state: String
    city: String
    addressLine1: String
    postalCode: String!
  }

  input InitCheckoutInput {
    dummy: String # Optional
  }

  input BeneficiaryInput {
    fullName: String!
    phone: String
    phoneAlt: String
    notes: String
  }

  input AddressInput {
    beneficiaryId: ID!
    country: String
    state: String
    city: String
    addressLine1: String
    postalCode: String!
  }

  extend type Query {
    checkoutSession: CheckoutSession
    order(id: ID!): Order
  }

  extend type Mutation {
    startCheckout: CheckoutSession!
    setBeneficiary(input: BeneficiaryInput!): Beneficiary!
    addAddress(input: AddressInput!): Address!
    selectBeneficiary(beneficiaryId: ID!, addressId: ID!): CheckoutSession!
    setFulfillment(method: String!, warehouseId: String): CheckoutSession!
    reserveForCheckout: CheckoutSession! 
    cancelCheckout: Boolean!
    
    createOrderFromCheckout: Order!
    createStripePaymentIntent(orderId: ID!): PaymentIntentResponse!
  }

  type Order {
    id: ID!
    orderNumber: String!
    status: String!
    totalCents: Int!
    deliveryMethod: String!
    items: [OrderItem!]!
    createdAt: String!
  }

  type OrderItem {
    id: ID!
    title: String!
    qty: Int!
    unitPrice: Int!
    totalPrice: Int!
  }

  type PaymentIntentResponse {
    clientSecret: String!
    providerRef: String!
  }

  # ============================================
  # AUTH & IDENTITY (Sprint 6)
  # ============================================

  enum UserStatus {
    ACTIVE
    BLOCKED
  }

  enum AuthProvider {
    OTP_SMS
    OTP_EMAIL
    GOOGLE
    APPLE
  }

  enum OtpChannel {
    SMS
    EMAIL
  }

  enum OtpPurpose {
    LOGIN
    VERIFY
    RECOVER
    LINK_PROVIDER
  }

  type User {
    id: ID!
    email: String
    phone: String
    fullName: String
    avatarUrl: String
    status: UserStatus!
    emailVerifiedAt: String
    phoneVerifiedAt: String
    identities: [AuthIdentity!]!
    createdAt: String!
  }

  type AuthIdentity {
    id: ID!
    provider: AuthProvider!
    email: String
    phone: String
    verifiedAt: String
  }

  type AuthPayload {
    accessToken: String!
    user: User!
  }

  type GenericResponse {
    ok: Boolean!
    message: String
  }

  input RequestOtpInput {
    channel: OtpChannel!
    destination: String!
    purpose: OtpPurpose!
  }

  input VerifyOtpInput {
    channel: OtpChannel!
    destination: String!
    code: String!
    purpose: OtpPurpose!
    profile: ProfileInput
  }

  input ProfileInput {
    fullName: String
  }

  input ResetPasswordInput {
    email: String!
    code: String!
    newPassword: String!
  }

  input LinkOtpInput {
    channel: OtpChannel!
    destination: String!
    code: String!
  }

  extend type Query {
    me: User
  }

  extend type Mutation {
    # OTP Authentication
    requestOtp(input: RequestOtpInput!): GenericResponse!
    verifyOtp(input: VerifyOtpInput!): AuthPayload!
    
    # OAuth
    authWithGoogle(idToken: String!): AuthPayload!
    authWithApple(idToken: String!): AuthPayload!
    
    # Password (optional)
    setPassword(newPassword: String!): GenericResponse!
    requestPasswordReset(email: String!): GenericResponse!
    resetPassword(input: ResetPasswordInput!): GenericResponse!
    
    # Provider Linking
    linkProviderGoogle(idToken: String!): GenericResponse!
    linkProviderApple(idToken: String!): GenericResponse!
    linkProviderOtp(input: LinkOtpInput!): GenericResponse!
    unlinkProvider(provider: AuthProvider!): GenericResponse!
    
    # Session Management
    logout: GenericResponse!
    refreshTokens: AuthPayload!
  }
`;
