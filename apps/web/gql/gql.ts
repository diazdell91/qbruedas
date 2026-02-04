/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query Me {\n    me {\n      id\n      email\n      phone\n      fullName\n      avatarUrl\n      emailVerifiedAt\n      phoneVerifiedAt\n      identities {\n        id\n        provider\n        email\n        phone\n        verifiedAt\n      }\n    }\n  }\n": typeof types.MeDocument,
    "\n  query GetMyCart {\n    myCart {\n      id\n      items {\n        id\n        title\n        sku\n        unitPrice\n        totalPrice\n        qty\n        variant {\n          id\n          product {\n             images { url }\n          }\n        }\n      }\n      totals {\n        subtotal\n        itemsCount\n      }\n    }\n  }\n": typeof types.GetMyCartDocument,
    "\n  mutation UpdateCartItem($cartItemId: ID!, $qty: Int!) {\n    updateCartItem(cartItemId: $cartItemId, qty: $qty) {\n      id\n      items { id qty totalPrice }\n      totals { subtotal itemsCount }\n    }\n  }\n": typeof types.UpdateCartItemDocument,
    "\n  mutation RemoveCartItem($cartItemId: ID!) {\n    removeCartItem(cartItemId: $cartItemId) {\n      id\n      items { id }\n      totals { subtotal }\n    }\n  }\n": typeof types.RemoveCartItemDocument,
    "\n  query GetCheckoutSession {\n    checkoutSession {\n      id step deliveryMethod reservationId expiresAt\n      selectedWarehouse { id name }\n      selectedBeneficiary { id fullName phone addresses { id addressLine1 city } }\n      selectedAddress { id addressLine1 city }\n      cart { items { id title quantity: qty totalPrice } totals { subtotal } }\n    }\n    warehouses { id name }\n  }\n": typeof types.GetCheckoutSessionDocument,
    "mutation StartCheckout { startCheckout { id step } }": typeof types.StartCheckoutDocument,
    "mutation SetBeneficiary($input: BeneficiaryInput!) { setBeneficiary(input: $input) { id } }": typeof types.SetBeneficiaryDocument,
    "mutation AddAddress($input: AddressInput!) { addAddress(input: $input) { id } }": typeof types.AddAddressDocument,
    "mutation SelectBeneficiary($benId: ID!, $addrId: ID!) { selectBeneficiary(beneficiaryId: $benId, addressId: $addrId) { id step } }": typeof types.SelectBeneficiaryDocument,
    "mutation SetFulfillment($method: String!, $whId: String) { setFulfillment(method: $method, warehouseId: $whId) { id step } }": typeof types.SetFulfillmentDocument,
    "mutation ReserveForCheckout { reserveForCheckout { id step reservationId expiresAt } }": typeof types.ReserveForCheckoutDocument,
    "mutation CreateOrderFromCheckout { createOrderFromCheckout { id orderNumber totalCents } }": typeof types.CreateOrderFromCheckoutDocument,
    "mutation CreatePaymentIntent($orderId: ID!) { createStripePaymentIntent(orderId: $orderId) { clientSecret providerRef } }": typeof types.CreatePaymentIntentDocument,
    "\n  query GetOrder($id: ID!) {\n    order(id: $id) {\n      id\n      orderNumber\n      status\n      totalCents\n      items { title qty totalPrice }\n    }\n  }\n": typeof types.GetOrderDocument,
    "\n  query GetProductBySlug($slug: String!) {\n    productBySlug(slug: $slug) {\n      id\n      title\n      description\n      status\n      condition\n      brand { name }\n      category { name }\n      images { url }\n      variants {\n        id\n        sku\n        priceCents\n        status\n      }\n    }\n  }\n": typeof types.GetProductBySlugDocument,
    "\n  mutation AddToCart($variantId: ID!, $qty: Int!) {\n    addToCart(variantId: $variantId, qty: $qty) {\n      id \n      items { id }\n    }\n  }\n": typeof types.AddToCartDocument,
    "\n  query GetStoreProducts($filters: ProductFilterInput, $paging: PagingInput) {\n    products(filters: $filters, paging: $paging) {\n      items {\n        id\n        title\n        slug\n        status\n        variants {\n          priceCents\n        }\n        images {\n          url\n        }\n        category { name }\n      }\n      total\n    }\n    categories(parentId: null) { id name }\n    brands { id name }\n  }\n": typeof types.GetStoreProductsDocument,
    "\n  query GetRootCategories {\n    categories(parentId: null) {\n      id name slug domain isActive\n    }\n    # Mock Featured Products if we had them\n    # products(paging: { pageSize: 4 }) { items { id title slug brand { name } variants { priceCents } images { url } } }\n  }\n": typeof types.GetRootCategoriesDocument,
    "\n  query GetProducts($filters: ProductFilterInput!, $domain: Domain) {\n    products(filters: $filters) {\n      items {\n        id\n        title\n        slug\n        price: variants {\n          priceCents\n          currency\n        }\n        images {\n          url\n        }\n        brand {\n          name\n        }\n      }\n    }\n    categories(domain: $domain) {\n      id\n      name\n      slug\n    }\n  }\n": typeof types.GetProductsDocument,
    "\n  query GetAdminBrands {\n    brands {\n      id\n      name\n      slug\n      isActive\n    }\n  }\n": typeof types.GetAdminBrandsDocument,
    "\n  query GetAdminCategories {\n    categories {\n      id\n      name\n      slug\n      domain\n      isActive\n    }\n  }\n": typeof types.GetAdminCategoriesDocument,
    "\n  query GetInventoryProducts {\n    products(paging: { pageSize: 50 }) {\n      items {\n        id\n        title\n        slug\n        variants {\n          id\n          sku\n          priceCents\n        }\n      }\n    }\n  }\n": typeof types.GetInventoryProductsDocument,
    "\n  query GetWarehouses {\n    warehouses {\n      id\n      name\n      code\n    }\n  }\n": typeof types.GetWarehousesDocument,
};
const documents: Documents = {
    "\n  query Me {\n    me {\n      id\n      email\n      phone\n      fullName\n      avatarUrl\n      emailVerifiedAt\n      phoneVerifiedAt\n      identities {\n        id\n        provider\n        email\n        phone\n        verifiedAt\n      }\n    }\n  }\n": types.MeDocument,
    "\n  query GetMyCart {\n    myCart {\n      id\n      items {\n        id\n        title\n        sku\n        unitPrice\n        totalPrice\n        qty\n        variant {\n          id\n          product {\n             images { url }\n          }\n        }\n      }\n      totals {\n        subtotal\n        itemsCount\n      }\n    }\n  }\n": types.GetMyCartDocument,
    "\n  mutation UpdateCartItem($cartItemId: ID!, $qty: Int!) {\n    updateCartItem(cartItemId: $cartItemId, qty: $qty) {\n      id\n      items { id qty totalPrice }\n      totals { subtotal itemsCount }\n    }\n  }\n": types.UpdateCartItemDocument,
    "\n  mutation RemoveCartItem($cartItemId: ID!) {\n    removeCartItem(cartItemId: $cartItemId) {\n      id\n      items { id }\n      totals { subtotal }\n    }\n  }\n": types.RemoveCartItemDocument,
    "\n  query GetCheckoutSession {\n    checkoutSession {\n      id step deliveryMethod reservationId expiresAt\n      selectedWarehouse { id name }\n      selectedBeneficiary { id fullName phone addresses { id addressLine1 city } }\n      selectedAddress { id addressLine1 city }\n      cart { items { id title quantity: qty totalPrice } totals { subtotal } }\n    }\n    warehouses { id name }\n  }\n": types.GetCheckoutSessionDocument,
    "mutation StartCheckout { startCheckout { id step } }": types.StartCheckoutDocument,
    "mutation SetBeneficiary($input: BeneficiaryInput!) { setBeneficiary(input: $input) { id } }": types.SetBeneficiaryDocument,
    "mutation AddAddress($input: AddressInput!) { addAddress(input: $input) { id } }": types.AddAddressDocument,
    "mutation SelectBeneficiary($benId: ID!, $addrId: ID!) { selectBeneficiary(beneficiaryId: $benId, addressId: $addrId) { id step } }": types.SelectBeneficiaryDocument,
    "mutation SetFulfillment($method: String!, $whId: String) { setFulfillment(method: $method, warehouseId: $whId) { id step } }": types.SetFulfillmentDocument,
    "mutation ReserveForCheckout { reserveForCheckout { id step reservationId expiresAt } }": types.ReserveForCheckoutDocument,
    "mutation CreateOrderFromCheckout { createOrderFromCheckout { id orderNumber totalCents } }": types.CreateOrderFromCheckoutDocument,
    "mutation CreatePaymentIntent($orderId: ID!) { createStripePaymentIntent(orderId: $orderId) { clientSecret providerRef } }": types.CreatePaymentIntentDocument,
    "\n  query GetOrder($id: ID!) {\n    order(id: $id) {\n      id\n      orderNumber\n      status\n      totalCents\n      items { title qty totalPrice }\n    }\n  }\n": types.GetOrderDocument,
    "\n  query GetProductBySlug($slug: String!) {\n    productBySlug(slug: $slug) {\n      id\n      title\n      description\n      status\n      condition\n      brand { name }\n      category { name }\n      images { url }\n      variants {\n        id\n        sku\n        priceCents\n        status\n      }\n    }\n  }\n": types.GetProductBySlugDocument,
    "\n  mutation AddToCart($variantId: ID!, $qty: Int!) {\n    addToCart(variantId: $variantId, qty: $qty) {\n      id \n      items { id }\n    }\n  }\n": types.AddToCartDocument,
    "\n  query GetStoreProducts($filters: ProductFilterInput, $paging: PagingInput) {\n    products(filters: $filters, paging: $paging) {\n      items {\n        id\n        title\n        slug\n        status\n        variants {\n          priceCents\n        }\n        images {\n          url\n        }\n        category { name }\n      }\n      total\n    }\n    categories(parentId: null) { id name }\n    brands { id name }\n  }\n": types.GetStoreProductsDocument,
    "\n  query GetRootCategories {\n    categories(parentId: null) {\n      id name slug domain isActive\n    }\n    # Mock Featured Products if we had them\n    # products(paging: { pageSize: 4 }) { items { id title slug brand { name } variants { priceCents } images { url } } }\n  }\n": types.GetRootCategoriesDocument,
    "\n  query GetProducts($filters: ProductFilterInput!, $domain: Domain) {\n    products(filters: $filters) {\n      items {\n        id\n        title\n        slug\n        price: variants {\n          priceCents\n          currency\n        }\n        images {\n          url\n        }\n        brand {\n          name\n        }\n      }\n    }\n    categories(domain: $domain) {\n      id\n      name\n      slug\n    }\n  }\n": types.GetProductsDocument,
    "\n  query GetAdminBrands {\n    brands {\n      id\n      name\n      slug\n      isActive\n    }\n  }\n": types.GetAdminBrandsDocument,
    "\n  query GetAdminCategories {\n    categories {\n      id\n      name\n      slug\n      domain\n      isActive\n    }\n  }\n": types.GetAdminCategoriesDocument,
    "\n  query GetInventoryProducts {\n    products(paging: { pageSize: 50 }) {\n      items {\n        id\n        title\n        slug\n        variants {\n          id\n          sku\n          priceCents\n        }\n      }\n    }\n  }\n": types.GetInventoryProductsDocument,
    "\n  query GetWarehouses {\n    warehouses {\n      id\n      name\n      code\n    }\n  }\n": types.GetWarehousesDocument,
};

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = gql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function gql(source: string): unknown;

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query Me {\n    me {\n      id\n      email\n      phone\n      fullName\n      avatarUrl\n      emailVerifiedAt\n      phoneVerifiedAt\n      identities {\n        id\n        provider\n        email\n        phone\n        verifiedAt\n      }\n    }\n  }\n"): (typeof documents)["\n  query Me {\n    me {\n      id\n      email\n      phone\n      fullName\n      avatarUrl\n      emailVerifiedAt\n      phoneVerifiedAt\n      identities {\n        id\n        provider\n        email\n        phone\n        verifiedAt\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetMyCart {\n    myCart {\n      id\n      items {\n        id\n        title\n        sku\n        unitPrice\n        totalPrice\n        qty\n        variant {\n          id\n          product {\n             images { url }\n          }\n        }\n      }\n      totals {\n        subtotal\n        itemsCount\n      }\n    }\n  }\n"): (typeof documents)["\n  query GetMyCart {\n    myCart {\n      id\n      items {\n        id\n        title\n        sku\n        unitPrice\n        totalPrice\n        qty\n        variant {\n          id\n          product {\n             images { url }\n          }\n        }\n      }\n      totals {\n        subtotal\n        itemsCount\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation UpdateCartItem($cartItemId: ID!, $qty: Int!) {\n    updateCartItem(cartItemId: $cartItemId, qty: $qty) {\n      id\n      items { id qty totalPrice }\n      totals { subtotal itemsCount }\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateCartItem($cartItemId: ID!, $qty: Int!) {\n    updateCartItem(cartItemId: $cartItemId, qty: $qty) {\n      id\n      items { id qty totalPrice }\n      totals { subtotal itemsCount }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation RemoveCartItem($cartItemId: ID!) {\n    removeCartItem(cartItemId: $cartItemId) {\n      id\n      items { id }\n      totals { subtotal }\n    }\n  }\n"): (typeof documents)["\n  mutation RemoveCartItem($cartItemId: ID!) {\n    removeCartItem(cartItemId: $cartItemId) {\n      id\n      items { id }\n      totals { subtotal }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetCheckoutSession {\n    checkoutSession {\n      id step deliveryMethod reservationId expiresAt\n      selectedWarehouse { id name }\n      selectedBeneficiary { id fullName phone addresses { id addressLine1 city } }\n      selectedAddress { id addressLine1 city }\n      cart { items { id title quantity: qty totalPrice } totals { subtotal } }\n    }\n    warehouses { id name }\n  }\n"): (typeof documents)["\n  query GetCheckoutSession {\n    checkoutSession {\n      id step deliveryMethod reservationId expiresAt\n      selectedWarehouse { id name }\n      selectedBeneficiary { id fullName phone addresses { id addressLine1 city } }\n      selectedAddress { id addressLine1 city }\n      cart { items { id title quantity: qty totalPrice } totals { subtotal } }\n    }\n    warehouses { id name }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation StartCheckout { startCheckout { id step } }"): (typeof documents)["mutation StartCheckout { startCheckout { id step } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation SetBeneficiary($input: BeneficiaryInput!) { setBeneficiary(input: $input) { id } }"): (typeof documents)["mutation SetBeneficiary($input: BeneficiaryInput!) { setBeneficiary(input: $input) { id } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation AddAddress($input: AddressInput!) { addAddress(input: $input) { id } }"): (typeof documents)["mutation AddAddress($input: AddressInput!) { addAddress(input: $input) { id } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation SelectBeneficiary($benId: ID!, $addrId: ID!) { selectBeneficiary(beneficiaryId: $benId, addressId: $addrId) { id step } }"): (typeof documents)["mutation SelectBeneficiary($benId: ID!, $addrId: ID!) { selectBeneficiary(beneficiaryId: $benId, addressId: $addrId) { id step } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation SetFulfillment($method: String!, $whId: String) { setFulfillment(method: $method, warehouseId: $whId) { id step } }"): (typeof documents)["mutation SetFulfillment($method: String!, $whId: String) { setFulfillment(method: $method, warehouseId: $whId) { id step } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation ReserveForCheckout { reserveForCheckout { id step reservationId expiresAt } }"): (typeof documents)["mutation ReserveForCheckout { reserveForCheckout { id step reservationId expiresAt } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation CreateOrderFromCheckout { createOrderFromCheckout { id orderNumber totalCents } }"): (typeof documents)["mutation CreateOrderFromCheckout { createOrderFromCheckout { id orderNumber totalCents } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "mutation CreatePaymentIntent($orderId: ID!) { createStripePaymentIntent(orderId: $orderId) { clientSecret providerRef } }"): (typeof documents)["mutation CreatePaymentIntent($orderId: ID!) { createStripePaymentIntent(orderId: $orderId) { clientSecret providerRef } }"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetOrder($id: ID!) {\n    order(id: $id) {\n      id\n      orderNumber\n      status\n      totalCents\n      items { title qty totalPrice }\n    }\n  }\n"): (typeof documents)["\n  query GetOrder($id: ID!) {\n    order(id: $id) {\n      id\n      orderNumber\n      status\n      totalCents\n      items { title qty totalPrice }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetProductBySlug($slug: String!) {\n    productBySlug(slug: $slug) {\n      id\n      title\n      description\n      status\n      condition\n      brand { name }\n      category { name }\n      images { url }\n      variants {\n        id\n        sku\n        priceCents\n        status\n      }\n    }\n  }\n"): (typeof documents)["\n  query GetProductBySlug($slug: String!) {\n    productBySlug(slug: $slug) {\n      id\n      title\n      description\n      status\n      condition\n      brand { name }\n      category { name }\n      images { url }\n      variants {\n        id\n        sku\n        priceCents\n        status\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation AddToCart($variantId: ID!, $qty: Int!) {\n    addToCart(variantId: $variantId, qty: $qty) {\n      id \n      items { id }\n    }\n  }\n"): (typeof documents)["\n  mutation AddToCart($variantId: ID!, $qty: Int!) {\n    addToCart(variantId: $variantId, qty: $qty) {\n      id \n      items { id }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetStoreProducts($filters: ProductFilterInput, $paging: PagingInput) {\n    products(filters: $filters, paging: $paging) {\n      items {\n        id\n        title\n        slug\n        status\n        variants {\n          priceCents\n        }\n        images {\n          url\n        }\n        category { name }\n      }\n      total\n    }\n    categories(parentId: null) { id name }\n    brands { id name }\n  }\n"): (typeof documents)["\n  query GetStoreProducts($filters: ProductFilterInput, $paging: PagingInput) {\n    products(filters: $filters, paging: $paging) {\n      items {\n        id\n        title\n        slug\n        status\n        variants {\n          priceCents\n        }\n        images {\n          url\n        }\n        category { name }\n      }\n      total\n    }\n    categories(parentId: null) { id name }\n    brands { id name }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetRootCategories {\n    categories(parentId: null) {\n      id name slug domain isActive\n    }\n    # Mock Featured Products if we had them\n    # products(paging: { pageSize: 4 }) { items { id title slug brand { name } variants { priceCents } images { url } } }\n  }\n"): (typeof documents)["\n  query GetRootCategories {\n    categories(parentId: null) {\n      id name slug domain isActive\n    }\n    # Mock Featured Products if we had them\n    # products(paging: { pageSize: 4 }) { items { id title slug brand { name } variants { priceCents } images { url } } }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetProducts($filters: ProductFilterInput!, $domain: Domain) {\n    products(filters: $filters) {\n      items {\n        id\n        title\n        slug\n        price: variants {\n          priceCents\n          currency\n        }\n        images {\n          url\n        }\n        brand {\n          name\n        }\n      }\n    }\n    categories(domain: $domain) {\n      id\n      name\n      slug\n    }\n  }\n"): (typeof documents)["\n  query GetProducts($filters: ProductFilterInput!, $domain: Domain) {\n    products(filters: $filters) {\n      items {\n        id\n        title\n        slug\n        price: variants {\n          priceCents\n          currency\n        }\n        images {\n          url\n        }\n        brand {\n          name\n        }\n      }\n    }\n    categories(domain: $domain) {\n      id\n      name\n      slug\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetAdminBrands {\n    brands {\n      id\n      name\n      slug\n      isActive\n    }\n  }\n"): (typeof documents)["\n  query GetAdminBrands {\n    brands {\n      id\n      name\n      slug\n      isActive\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetAdminCategories {\n    categories {\n      id\n      name\n      slug\n      domain\n      isActive\n    }\n  }\n"): (typeof documents)["\n  query GetAdminCategories {\n    categories {\n      id\n      name\n      slug\n      domain\n      isActive\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetInventoryProducts {\n    products(paging: { pageSize: 50 }) {\n      items {\n        id\n        title\n        slug\n        variants {\n          id\n          sku\n          priceCents\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query GetInventoryProducts {\n    products(paging: { pageSize: 50 }) {\n      items {\n        id\n        title\n        slug\n        variants {\n          id\n          sku\n          priceCents\n        }\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetWarehouses {\n    warehouses {\n      id\n      name\n      code\n    }\n  }\n"): (typeof documents)["\n  query GetWarehouses {\n    warehouses {\n      id\n      name\n      code\n    }\n  }\n"];

export function gql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;