/*
  Warnings:

  - You are about to drop the column `assignedSeniorId` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `conversionRemarks` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `interestedPlan` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `leadId` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `remarks` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `scheduledAt` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `seniorScheduledAt` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `visitLocation` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the column `visitedAt` on the `FieldVisit` table. All the data in the column will be lost.
  - You are about to drop the `Attachment` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `clientLocation` to the `FieldVisit` table without a default value. This is not possible if the table is not empty.
  - Made the column `agentId` on table `FieldVisit` required. This step will fail if there are existing NULL values in that column.
  - Made the column `clientFirstName` on table `FieldVisit` required. This step will fail if there are existing NULL values in that column.
  - Made the column `clientLastName` on table `FieldVisit` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `Attachment` DROP FOREIGN KEY `Attachment_visitId_fkey`;

-- DropForeignKey
ALTER TABLE `FieldVisit` DROP FOREIGN KEY `FieldVisit_agentId_fkey`;

-- DropForeignKey
ALTER TABLE `FieldVisit` DROP FOREIGN KEY `FieldVisit_assignedSeniorId_fkey`;

-- DropForeignKey
ALTER TABLE `FieldVisit` DROP FOREIGN KEY `FieldVisit_leadId_fkey`;

-- DropIndex
DROP INDEX `FieldVisit_assignedSeniorId_idx` ON `FieldVisit`;

-- DropIndex
DROP INDEX `FieldVisit_leadId_idx` ON `FieldVisit`;

-- AlterTable
ALTER TABLE `ClientLogin` ADD COLUMN `convertedById` VARCHAR(191) NULL,
    ADD COLUMN `convertedByName` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `FieldVisit` DROP COLUMN `assignedSeniorId`,
    DROP COLUMN `conversionRemarks`,
    DROP COLUMN `interestedPlan`,
    DROP COLUMN `leadId`,
    DROP COLUMN `remarks`,
    DROP COLUMN `scheduledAt`,
    DROP COLUMN `seniorScheduledAt`,
    DROP COLUMN `visitLocation`,
    DROP COLUMN `visitedAt`,
    ADD COLUMN `clientLocation` VARCHAR(191) NOT NULL,
    ADD COLUMN `imagePath` VARCHAR(191) NULL,
    ADD COLUMN `loanTypeId` VARCHAR(191) NULL,
    ADD COLUMN `locationString` VARCHAR(191) NULL,
    MODIFY `agentId` VARCHAR(191) NOT NULL,
    MODIFY `clientFirstName` VARCHAR(191) NOT NULL,
    MODIFY `clientLastName` VARCHAR(191) NOT NULL;

-- DropTable
DROP TABLE `Attachment`;

-- CreateIndex
CREATE INDEX `FieldVisit_loanTypeId_idx` ON `FieldVisit`(`loanTypeId`);

-- CreateIndex
CREATE INDEX `FieldVisit_createdAt_idx` ON `FieldVisit`(`createdAt`);

-- AddForeignKey
ALTER TABLE `FieldVisit` ADD CONSTRAINT `FieldVisit_agentId_fkey` FOREIGN KEY (`agentId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FieldVisit` ADD CONSTRAINT `FieldVisit_loanTypeId_fkey` FOREIGN KEY (`loanTypeId`) REFERENCES `LoanType`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
