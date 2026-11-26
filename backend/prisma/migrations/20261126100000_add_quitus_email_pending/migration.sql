ALTER TABLE "Quitus" ADD COLUMN "emailPending" BOOLEAN NOT NULL DEFAULT false;

-- Adresse de la fiche modifiée depuis le dernier envoi : le quitus est à renvoyer.
UPDATE "Quitus" AS q
SET "emailPending" = true
FROM "EnrolledStudent" AS s
WHERE q."enrollmentId" = s."id"
  AND q."studentEmail" IS NOT NULL
  AND lower(q."studentEmail") <> lower(s."email");
