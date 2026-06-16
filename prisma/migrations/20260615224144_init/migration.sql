/*
  Warnings:

  - You are about to alter the column `startDatetime` on the `FlightLog` table. The data in that column could be lost. The data in that column will be cast from `DateTime(0)` to `DateTime`.
  - You are about to alter the column `endDatetime` on the `FlightLog` table. The data in that column could be lost. The data in that column will be cast from `DateTime(0)` to `DateTime`.

*/
-- AlterTable
ALTER TABLE `FlightLog` MODIFY `startDatetime` DATETIME NOT NULL,
    MODIFY `endDatetime` DATETIME NOT NULL;
