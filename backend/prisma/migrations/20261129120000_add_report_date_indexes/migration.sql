-- KAN-68: indexes for the analytics "last 30 days" counts (created_at also
-- orders the public report list).

-- CreateIndex
CREATE INDEX "pet_reports_created_at_idx" ON "pet_reports"("created_at");

-- CreateIndex
CREATE INDEX "pet_reports_resolved_at_idx" ON "pet_reports"("resolved_at");

