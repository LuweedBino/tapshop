-- CreateTable
CREATE TABLE "PhoneShoot" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "scenes" JSONB NOT NULL DEFAULT '[]',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhoneShoot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PhoneTake" (
    "id" TEXT NOT NULL,
    "shootId" TEXT NOT NULL,
    "scene" INTEGER NOT NULL,
    "vaultItemId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhoneTake_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PhoneShoot_creatorId_idx" ON "PhoneShoot"("creatorId");

-- CreateIndex
CREATE INDEX "PhoneTake_shootId_idx" ON "PhoneTake"("shootId");

-- AddForeignKey
ALTER TABLE "PhoneShoot" ADD CONSTRAINT "PhoneShoot_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "Creator"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhoneTake" ADD CONSTRAINT "PhoneTake_shootId_fkey" FOREIGN KEY ("shootId") REFERENCES "PhoneShoot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhoneTake" ADD CONSTRAINT "PhoneTake_vaultItemId_fkey" FOREIGN KEY ("vaultItemId") REFERENCES "VaultItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
