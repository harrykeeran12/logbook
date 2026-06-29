/*
  Warnings:

  - You are about to alter the column `startDatetime` on the `FlightLog` table. The data in that column could be lost. The data in that column will be cast from `DateTime(0)` to `DateTime`.
  - You are about to alter the column `endDatetime` on the `FlightLog` table. The data in that column could be lost. The data in that column will be cast from `DateTime(0)` to `DateTime`.
  - Added the required column `aircraftHours` to the `Plane` table without a default value. This is not possible if the table is not empty.
  - Added the required column `engineHours` to the `Plane` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ownerOwnerID` to the `Plane` table without a default value. This is not possible if the table is not empty.
  - Added the required column `propellerHours` to the `Plane` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalFlights` to the `Plane` table without a default value. This is not possible if the table is not empty.
  - Made the column `transponderType` on table `Plane` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `FlightLog` MODIFY `startDatetime` DATETIME NOT NULL,
    MODIFY `endDatetime` DATETIME NOT NULL;

-- AlterTable
ALTER TABLE `Plane` ADD COLUMN `aircraftHours` VARCHAR(6) NOT NULL,
    ADD COLUMN `engineHours` VARCHAR(6) NOT NULL,
    ADD COLUMN `ownerOwnerID` VARCHAR(191) NOT NULL,
    ADD COLUMN `propellerHours` VARCHAR(6) NOT NULL,
    ADD COLUMN `totalFlights` INTEGER NOT NULL,
    MODIFY `transponderType` ENUM('ADSB', 'MODE_S') NOT NULL;

-- CreateTable
CREATE TABLE `ModificationDoc` (
    `equipmentID` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(191) NOT NULL,
    `dateOfModification` DATETIME NOT NULL,
    `status` ENUM('Complied', 'NotComplied') NOT NULL,
    `type` ENUM('AirworthinessDirective', 'ServiceBulletin', 'Modification') NOT NULL,
    `planePlaneID` VARCHAR(191) NOT NULL,
    `modificationNotes` TEXT NOT NULL,
    `partID` VARCHAR(12) NOT NULL,
    `serialNo` VARCHAR(9) NOT NULL,

    PRIMARY KEY (`equipmentID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Owner` (
    `ownerID` VARCHAR(191) NOT NULL,
    `ownerName` VARCHAR(255) NOT NULL,
    `address` VARCHAR(255) NOT NULL,
    `billingAddress` VARCHAR(255) NOT NULL,
    `telephoneNumber` VARCHAR(11) NOT NULL,
    `emailAddress` VARCHAR(255) NOT NULL,
    `mobileNumber` VARCHAR(11) NOT NULL,
    `accountNumber` VARCHAR(8) NOT NULL,

    PRIMARY KEY (`ownerID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Plane` ADD CONSTRAINT `Plane_ownerOwnerID_fkey` FOREIGN KEY (`ownerOwnerID`) REFERENCES `Owner`(`ownerID`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ModificationDoc` ADD CONSTRAINT `ModificationDoc_planePlaneID_fkey` FOREIGN KEY (`planePlaneID`) REFERENCES `Plane`(`planeID`) ON DELETE RESTRICT ON UPDATE CASCADE;
