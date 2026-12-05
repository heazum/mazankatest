import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("group/:slug", "routes/group.$slug.tsx"),
	route("product/:slug", "routes/product.$slug.tsx"),
	route("cart", "routes/cart.tsx"),
	route("sale", "routes/sale.tsx"),
	route("embroidery", "routes/embroidery.tsx"),
	route("checkout", "routes/checkout.tsx"),
	route("order/success", "routes/order.success.tsx"),
	route("account", "routes/account.tsx"),
	route("info/:slug", "routes/info.$slug.tsx"),
	route("admin", "routes/admin.tsx"),
] satisfies RouteConfig;
