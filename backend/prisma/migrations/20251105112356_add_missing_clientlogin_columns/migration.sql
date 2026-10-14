/*
  Warnings:

  - You are about to drop the column `createdBy` on the `ClientLogin` table. All the data in the column will be lost.
  - Added the required column `createdByName` to the `ClientLogin` table without a default value. This is not possible if the table is not empty.
  - Made the column `createdById` on table `ClientLogin` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `ClientLogin` DROP COLUMN `createdBy`,
    ADD COLUMN `createdByName` VARCHAR(191) NOT NULL,
    ADD COLUMN `updatedById` VARCHAR(191) NULL,
    ADD COLUMN `updatedByName` VARCHAR(191) NULL,
    MODIFY `createdById` VARCHAR(191) NOT NULL;
