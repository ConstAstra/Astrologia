-- L'horoscope du jour par e-mail devient un opt-in explicite pour les
-- nouveaux comptes (les comptes existants gardent leur réglage actuel).
ALTER TABLE "User" ALTER COLUMN "dailyHoroscopeOptIn" SET DEFAULT false;

-- Préavis avant suppression d'un compte inactif depuis 3 ans.
ALTER TABLE "User" ADD COLUMN "inactivityWarningSentAt" TIMESTAMP(3);
