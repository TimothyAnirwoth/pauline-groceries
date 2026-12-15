CREATE TYPE "OrderStatus" AS ENUM ('PLACED','CONFIRMED','PICKING','PACKED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING','PAID','FAILED','REFUNDED');
CREATE TYPE "PaymentMethod" AS ENUM ('MTN_MOMO','AIRTEL_MONEY','CASH_ON_DELIVERY');
CREATE TYPE "DeliveryStatus" AS ENUM ('PENDING','ASSIGNED','PICKED_UP','DELIVERED','FAILED');

CREATE TABLE "Customer" (
"id" TEXT NOT NULL,"name" TEXT NOT NULL,"phone" TEXT NOT NULL,"email" TEXT,
"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,
CONSTRAINT "Customer_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Address" (
"id" TEXT NOT NULL,"customerId" TEXT NOT NULL,"label" TEXT,"recipient" TEXT NOT NULL,"phone" TEXT NOT NULL,
"line1" TEXT NOT NULL,"line2" TEXT,"area" TEXT NOT NULL,"city" TEXT NOT NULL,"instructions" TEXT,
"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "Address_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Order" (
"id" TEXT NOT NULL,"orderNumber" TEXT NOT NULL,"customerId" TEXT NOT NULL,"addressId" TEXT NOT NULL,
"status" "OrderStatus" NOT NULL DEFAULT 'PLACED',"paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
"paymentMethod" "PaymentMethod" NOT NULL,"subtotalMinor" INTEGER NOT NULL,"deliveryFeeMinor" INTEGER NOT NULL,
"discountMinor" INTEGER NOT NULL DEFAULT 0,"totalMinor" INTEGER NOT NULL,"currency" TEXT NOT NULL DEFAULT 'UGX',
"customerNote" TEXT,"confirmedAt" TIMESTAMP(3),"deliveredAt" TIMESTAMP(3),"cancelledAt" TIMESTAMP(3),
"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,
CONSTRAINT "Order_pkey" PRIMARY KEY ("id"));
CREATE TABLE "OrderItem" (
"id" TEXT NOT NULL,"orderId" TEXT NOT NULL,"productId" TEXT NOT NULL,"productName" TEXT NOT NULL,
"unit" "SellingUnit" NOT NULL,"quantity" DECIMAL(12,3) NOT NULL,"unitPriceMinor" INTEGER NOT NULL,
"lineTotalMinor" INTEGER NOT NULL,CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Rider" (
"id" TEXT NOT NULL,"name" TEXT NOT NULL,"phone" TEXT NOT NULL,"isActive" BOOLEAN NOT NULL DEFAULT true,
"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,
CONSTRAINT "Rider_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Delivery" (
"id" TEXT NOT NULL,"orderId" TEXT NOT NULL,"riderId" TEXT,"assignedById" TEXT,
"status" "DeliveryStatus" NOT NULL DEFAULT 'PENDING',"assignedAt" TIMESTAMP(3),"pickedUpAt" TIMESTAMP(3),
"deliveredAt" TIMESTAMP(3),"proofNote" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "Delivery_pkey" PRIMARY KEY ("id"));

CREATE UNIQUE INDEX "Customer_phone_key" ON "Customer"("phone");
CREATE INDEX "Address_customerId_idx" ON "Address"("customerId");
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status","createdAt");
CREATE INDEX "Order_customerId_createdAt_idx" ON "Order"("customerId","createdAt");
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");
CREATE UNIQUE INDEX "Rider_phone_key" ON "Rider"("phone");
CREATE UNIQUE INDEX "Delivery_orderId_key" ON "Delivery"("orderId");
CREATE INDEX "Delivery_status_createdAt_idx" ON "Delivery"("status","createdAt");

ALTER TABLE "Address" ADD CONSTRAINT "Address_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "Address"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Delivery" ADD CONSTRAINT "Delivery_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Delivery" ADD CONSTRAINT "Delivery_riderId_fkey" FOREIGN KEY ("riderId") REFERENCES "Rider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Delivery" ADD CONSTRAINT "Delivery_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
