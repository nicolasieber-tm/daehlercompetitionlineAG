-- Rückmeldung dÄHLer 30.11.2026: Der Kunde wählt im Terminschritt, ob er die
-- Teile mit Einbau bei dÄHLer in Belp oder nur die Teile beziehen möchte.
-- Die Excel führt nur Preise inklusive Einbau, den Teilepreis setzt dÄHLer im
-- Antwortentwurf ein. Bestehende Anfragen: mit Einbau (bisheriger Ablauf).
alter table inquiries add column fitting text not null default 'with_fitting'
  check (fitting in ('with_fitting', 'parts_only'));

comment on column inquiries.fitting is
  'Umfang aus dem Terminschritt: with_fitting (mit Einbau in Belp) | parts_only (nur Teile). Steuert Zeilen in Bestätigungsmail, interner Mail und Antwortentwurf.';
