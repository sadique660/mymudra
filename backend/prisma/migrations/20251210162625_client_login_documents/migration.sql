-- CreateTable
CREATE TABLE `ClientLoginDocument` (
    `id` VARCHAR(191) NOT NULL,
    `clientLoginId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `filePath` VARCHAR(191) NOT NULL,
    `mimeType` VARCHAR(191) NULL,
    `size` INTEGER NULL,
    `uploadedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ClientLoginDocument_clientLoginId_idx`(`clientLoginId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ClientLoginDocument` ADD CONSTRAINT `ClientLoginDocument_clientLoginId_fkey` FOREIGN KEY (`clientLoginId`) REFERENCES `ClientLogin`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ClientLoginDocument` ADD CONSTRAINT `ClientLoginDocument_uploadedById_fkey` FOREIGN KEY (`uploadedById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
