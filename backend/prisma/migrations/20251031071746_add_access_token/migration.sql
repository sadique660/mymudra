/*
  Warnings:

  - You are about to drop the column `metadata` on the `LeadEvent` table. All the data in the column will be lost.
  - You are about to drop the `RefreshToken` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `RefreshToken` DROP FOREIGN KEY `RefreshToken_replacedById_fkey`;

-- DropForeignKey
ALTER TABLE `RefreshToken` DROP FOREIGN KEY `RefreshToken_userId_fkey`;

-- AlterTable
ALTER TABLE `LeadEvent` DROP COLUMN `metadata`,
    ADD COLUMN `scheduleLocation` VARCHAR(191) NULL,
    ADD COLUMN `scheduleReason` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `User` ADD COLUMN `accessToken` VARCHAR(191) NULL;

-- DropTable
DROP TABLE `RefreshToken`;
