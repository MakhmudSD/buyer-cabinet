CREATE TYPE "public"."demo_action" AS ENUM('confirm', 'payment-claim');--> statement-breakpoint
CREATE TYPE "public"."demo_state" AS ENUM('received', 'matching', 'offer_ready', 'confirmed', 'payment_checking', 'paid', 'shipped', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."item_status" AS ENUM('pending', 'matched');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('not_invoiced', 'awaiting_payment', 'payment_checking', 'paid');--> statement-breakpoint
CREATE TYPE "public"."processing_status" AS ENUM('received', 'matching', 'offer_ready', 'confirmed', 'assembling', 'shipped', 'cancelled');--> statement-breakpoint
CREATE TABLE "demo_sessions" (
	"id" uuid NOT NULL,
	"order_number" text NOT NULL,
	"state" "demo_state" NOT NULL,
	"version" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "demo_sessions_order_number_id_pk" PRIMARY KEY("order_number","id")
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"order_number" text NOT NULL,
	"id" integer NOT NULL,
	"client_name" text NOT NULL,
	"supplier_name" text,
	"supplier_sku" text,
	"quantity" integer NOT NULL,
	"unit" text NOT NULL,
	"unit_price_kopecks" bigint,
	"line_total_kopecks" bigint,
	"shipping_eta" text,
	"status" "item_status" NOT NULL,
	CONSTRAINT "order_items_order_number_id_pk" PRIMARY KEY("order_number","id"),
	CONSTRAINT "positive_quantity" CHECK ("order_items"."quantity" > 0),
	CONSTRAINT "valid_item_price" CHECK (("order_items"."status" = 'pending' AND "order_items"."unit_price_kopecks" IS NULL AND "order_items"."line_total_kopecks" IS NULL) OR ("order_items"."status" = 'matched' AND "order_items"."unit_price_kopecks" IS NOT NULL AND "order_items"."line_total_kopecks" IS NOT NULL AND "order_items"."unit_price_kopecks" >= 0 AND "order_items"."line_total_kopecks" = "order_items"."unit_price_kopecks" * "order_items"."quantity" AND "order_items"."supplier_name" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"number" text PRIMARY KEY NOT NULL,
	"payer_id" text NOT NULL,
	"currency" text NOT NULL,
	"processing_status" "processing_status" NOT NULL,
	"payment_status" "payment_status" NOT NULL,
	"invoice_number" text NOT NULL,
	"invoice_filename" text NOT NULL,
	"invoice_url" text NOT NULL,
	"invoice_training" boolean NOT NULL,
	"invoice_note" text NOT NULL,
	"processing_note" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payers" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"inn" text NOT NULL,
	"kpp" text NOT NULL,
	"address" text NOT NULL,
	"email" text NOT NULL,
	"is_fictional" boolean NOT NULL,
	"note" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_status_events" (
	"session_id" uuid NOT NULL,
	"order_number" text NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"action" "demo_action" NOT NULL,
	"from_state" "demo_state" NOT NULL,
	"to_state" "demo_state" NOT NULL,
	"version" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_status_events_order_number_session_id_idempotency_key_pk" PRIMARY KEY("order_number","session_id","idempotency_key")
);
--> statement-breakpoint
ALTER TABLE "demo_sessions" ADD CONSTRAINT "demo_sessions_order_number_orders_number_fk" FOREIGN KEY ("order_number") REFERENCES "public"."orders"("number") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_number_orders_number_fk" FOREIGN KEY ("order_number") REFERENCES "public"."orders"("number") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_payer_id_payers_id_fk" FOREIGN KEY ("payer_id") REFERENCES "public"."payers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_status_events" ADD CONSTRAINT "order_status_events_order_number_session_id_demo_sessions_order_number_id_fk" FOREIGN KEY ("order_number","session_id") REFERENCES "public"."demo_sessions"("order_number","id") ON DELETE cascade ON UPDATE no action;