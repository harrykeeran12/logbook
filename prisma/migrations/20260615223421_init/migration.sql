-- CreateTable
CREATE TABLE `Pilot` (
    `pilotID` VARCHAR(191) NOT NULL,
    `pilotName` VARCHAR(255) NOT NULL,

    UNIQUE INDEX `Pilot_pilotName_key`(`pilotName`),
    PRIMARY KEY (`pilotID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Plane` (
    `planeID` VARCHAR(191) NOT NULL,
    `planeName` VARCHAR(255) NOT NULL,
    `transponderCode` VARCHAR(6) NULL,

    UNIQUE INDEX `Plane_planeName_key`(`planeName`),
    PRIMARY KEY (`planeID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FlightLog` (
    `logID` VARCHAR(191) NOT NULL,
    `pilotID` VARCHAR(191) NULL,
    `planeID` VARCHAR(191) NULL,
    `startDatetime` DATETIME NOT NULL,
    `endDatetime` DATETIME NOT NULL,

    PRIMARY KEY (`logID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FlyingSchool` (
    `flyingschoolID` VARCHAR(191) NOT NULL,
    `schoolName` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`flyingschoolID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `FlightLog` ADD CONSTRAINT `FlightLog_pilotID_fkey` FOREIGN KEY (`pilotID`) REFERENCES `Pilot`(`pilotID`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FlightLog` ADD CONSTRAINT `FlightLog_planeID_fkey` FOREIGN KEY (`planeID`) REFERENCES `Plane`(`planeID`) ON DELETE SET NULL ON UPDATE CASCADE;
