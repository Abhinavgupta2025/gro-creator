-- CreateEnum
CREATE TYPE "RegistrationState" AS ENUM ('NOT_STARTED', 'REGISTRATION_STARTED', 'APPLICATION_SUBMITTED', 'WAITING_FOR_CAPACITY', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED', 'APPROVED', 'REJECTED', 'ACTIVATED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('CREATOR', 'BRAND', 'ADMIN');

-- CreateEnum
CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'REJECTED', 'OFFER_RECEIVED', 'ACCEPTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "CollaborationStatus" AS ENUM ('OFFER_RECEIVED', 'NEGOTIATION', 'AGREED', 'IN_PROGRESS', 'SUBMITTED', 'AWAITING_APPROVAL', 'COMPLETED', 'CANCELLED', 'DISPUTED');

-- CreateEnum
CREATE TYPE "QueueEntryStatus" AS ENUM ('WAITING', 'ADMITTED', 'EXPIRED', 'CANCELLED');

-- AlterTable
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "role" "UserRole" NOT NULL DEFAULT 'CREATOR';

-- CreateTable
CREATE TABLE IF NOT EXISTS "creator_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "applicationReference" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "profilePhoto" TEXT,
    "city" TEXT NOT NULL DEFAULT 'Raipur',
    "district" TEXT NOT NULL DEFAULT 'Raipur',
    "state" TEXT NOT NULL DEFAULT 'Chhattisgarh',
    "country" TEXT NOT NULL DEFAULT 'India',
    "preferredLanguage" TEXT NOT NULL DEFAULT 'Hindi',
    "primaryCategory" TEXT NOT NULL DEFAULT 'Photography',
    "secondaryNiches" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bio" TEXT,
    "about" TEXT,
    "topicsOfExpertise" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "contentLanguages" TEXT[] DEFAULT ARRAY['Hindi']::TEXT[],
    "contentFormats" TEXT[] DEFAULT ARRAY['Reels', 'Posts']::TEXT[],
    "experienceLevel" TEXT DEFAULT 'Intermediate',
    "audienceLocation" TEXT DEFAULT 'Chhattisgarh, India',
    "socialLinks" JSONB,
    "portfolioItems" JSONB,
    "collaborationPreferences" JSONB,
    "registrationState" "RegistrationState" NOT NULL DEFAULT 'REGISTRATION_STARTED',
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "reviewNotes" TEXT,
    "rejectionReason" TEXT,
    "submittedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "shareCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "creator_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "brand_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "businessName" TEXT NOT NULL,
    "businessLogo" TEXT,
    "industry" TEXT NOT NULL,
    "website" TEXT,
    "location" TEXT NOT NULL DEFAULT 'Raipur, Chhattisgarh',
    "businessEmail" TEXT NOT NULL,
    "contactPerson" TEXT NOT NULL,
    "description" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brand_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "campaigns" (
    "id" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "location" TEXT NOT NULL DEFAULT 'Chhattisgarh',
    "objective" TEXT NOT NULL,
    "requiredCategory" TEXT NOT NULL,
    "requiredPlatform" TEXT NOT NULL DEFAULT 'Instagram',
    "compensationType" TEXT NOT NULL DEFAULT 'Paid',
    "budgetRange" TEXT,
    "deliverables" TEXT NOT NULL,
    "deadline" TIMESTAMP(3) NOT NULL,
    "status" "CampaignStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "campaign_applications" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'SUBMITTED',
    "pitchMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "collaborations" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT,
    "brandId" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "terms" TEXT,
    "status" "CollaborationStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "compensation" TEXT,
    "deadline" TIMESTAMP(3),
    "deliverables" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collaborations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "waiting_queue_entries" (
    "id" TEXT NOT NULL,
    "queueReference" TEXT NOT NULL,
    "queueNumber" SERIAL NOT NULL,
    "userId" TEXT,
    "email" TEXT,
    "status" "QueueEntryStatus" NOT NULL DEFAULT 'WAITING',
    "admissionToken" TEXT,
    "admittedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "attemptCount" INTEGER NOT NULL DEFAULT 1,
    "idempotencyKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "waiting_queue_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "waiting_room_configs" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "isPaused" BOOLEAN NOT NULL DEFAULT false,
    "isEmergencyShutdown" BOOLEAN NOT NULL DEFAULT false,
    "maxConcurrentSessions" INTEGER NOT NULL DEFAULT 50,
    "maxAdmissionsPerMinute" INTEGER NOT NULL DEFAULT 10,
    "maxAdmissionsPerHour" INTEGER NOT NULL DEFAULT 200,
    "maxPendingApplications" INTEGER NOT NULL DEFAULT 500,
    "queueBatchSize" INTEGER NOT NULL DEFAULT 5,
    "admissionIntervalSeconds" INTEGER NOT NULL DEFAULT 30,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "waiting_room_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "brand_enquiries" (
    "id" TEXT NOT NULL,
    "businessName" TEXT NOT NULL,
    "contactPerson" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "industry" TEXT NOT NULL,
    "budgetRange" TEXT,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "brand_enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'INFO',
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "creator_profiles_userId_key" ON "creator_profiles"("userId");
CREATE UNIQUE INDEX IF NOT EXISTS "creator_profiles_applicationReference_key" ON "creator_profiles"("applicationReference");
CREATE UNIQUE INDEX IF NOT EXISTS "creator_profiles_slug_key" ON "creator_profiles"("slug");
CREATE INDEX IF NOT EXISTS "creator_profiles_city_district_idx" ON "creator_profiles"("city", "district");
CREATE INDEX IF NOT EXISTS "creator_profiles_primaryCategory_idx" ON "creator_profiles"("primaryCategory");
CREATE INDEX IF NOT EXISTS "creator_profiles_registrationState_isPublic_idx" ON "creator_profiles"("registrationState", "isPublic");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "brand_profiles_userId_key" ON "brand_profiles"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "campaigns_status_category_idx" ON "campaigns"("status", "category");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "campaign_applications_campaignId_creatorId_key" ON "campaign_applications"("campaignId", "creatorId");
CREATE INDEX IF NOT EXISTS "campaign_applications_creatorId_idx" ON "campaign_applications"("creatorId");
CREATE INDEX IF NOT EXISTS "campaign_applications_status_idx" ON "campaign_applications"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "collaborations_creatorId_idx" ON "collaborations"("creatorId");
CREATE INDEX IF NOT EXISTS "collaborations_brandId_idx" ON "collaborations"("brandId");
CREATE INDEX IF NOT EXISTS "collaborations_status_idx" ON "collaborations"("status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "waiting_queue_entries_queueReference_key" ON "waiting_queue_entries"("queueReference");
CREATE UNIQUE INDEX IF NOT EXISTS "waiting_queue_entries_userId_key" ON "waiting_queue_entries"("userId");
CREATE UNIQUE INDEX IF NOT EXISTS "waiting_queue_entries_admissionToken_key" ON "waiting_queue_entries"("admissionToken");
CREATE UNIQUE INDEX IF NOT EXISTS "waiting_queue_entries_idempotencyKey_key" ON "waiting_queue_entries"("idempotencyKey");
CREATE INDEX IF NOT EXISTS "waiting_queue_entries_status_queueNumber_idx" ON "waiting_queue_entries"("status", "queueNumber");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_userId_isRead_idx" ON "notifications"("userId", "isRead");

-- AddForeignKey
ALTER TABLE "creator_profiles" ADD CONSTRAINT "creator_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "brand_profiles" ADD CONSTRAINT "brand_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "brand_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campaign_applications" ADD CONSTRAINT "campaign_applications_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campaign_applications" ADD CONSTRAINT "campaign_applications_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "creator_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "collaborations" ADD CONSTRAINT "collaborations_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "brand_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "collaborations" ADD CONSTRAINT "collaborations_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "creator_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "waiting_queue_entries" ADD CONSTRAINT "waiting_queue_entries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
