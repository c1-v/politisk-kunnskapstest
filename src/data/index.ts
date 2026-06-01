// Static imports of the curated data at build time.
// These JSON files are the source of truth and must never be edited from app code.
import partiesRaw from "./parties.json";
import domainsRaw from "./domains.json";
import questionsLongRaw from "./questions.long.json";
import questionsShortRaw from "./questions.short.json";
import type { Party, DomainMeta, Question } from "../types";

// The `_note` fields in parties.json / domains.json are documentation, not data.
export const parties = (partiesRaw as { parties: Party[] }).parties;
export const domains = (domainsRaw as { domains: DomainMeta[] }).domains;
export const questionsLong = questionsLongRaw as unknown as Question[];
export const questionsShort = questionsShortRaw as unknown as Question[];
