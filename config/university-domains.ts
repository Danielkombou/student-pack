/**
 * University email domain allowlist for student verification.
 *
 * Edit this file to add or remove universities. After changing it, restart the
 * dev server (or redeploy) for the change to take effect.
 *
 * MATCHING RULES
 * The email is trimmed, lower-cased, and the part after the last "@" is taken
 * as the domain. A trailing dot on the domain is ignored. The domain matches if
 * either rule below matches:
 *
 * 1. academicSuffixes: the domain equals the suffix, or ends with "." + suffix.
 *    Suffixes are stored WITHOUT a leading dot ("edu", not ".edu").
 *      "mit.edu"        matches "edu"
 *      "cs.stanford.edu" matches "edu"   (subdomains of a matching domain match)
 *      "ox.ac.uk"       matches "ac.uk"
 *      "notedu.com"     does NOT match "edu" (the dot before the suffix is required)
 *      "edu.example.com" does NOT match "edu" (the suffix must be at the end)
 *
 * 2. universityDomains: the domain equals the listed domain, or is a subdomain
 *    of it (ends with "." + domain). Use this for universities whose domain is
 *    not under an academic suffix, e.g. "ethz.ch".
 *      "ethz.ch"        matches "ethz.ch"
 *      "student.ethz.ch" matches "ethz.ch"
 *      "notethz.ch"     does NOT match "ethz.ch"
 *
 * Anything else does not match and the student is not verified.
 *
 * NOTE: a domain match only shows that the address is shaped like a university
 * address. It does not prove the student owns that inbox. Unpack sends a
 * confirmation link to the address, and the student is verified only after
 * opening it.
 *
 * This is a starter list, not a complete directory of universities. Add entries
 * as needed, one per line, lower-case, with no "@" and no leading dot.
 */

/** Academic domain suffixes (without a leading dot). Matches the suffix itself and any subdomain. */
export const academicSuffixes: readonly string[] = [
  // United States and many universities elsewhere
  "edu",
  // United Kingdom
  "ac.uk",
  // Australia
  "edu.au",
  // New Zealand
  "ac.nz",
  // India
  "ac.in",
  "edu.in",
  // Japan
  "ac.jp",
  // China
  "edu.cn",
  // Hong Kong
  "edu.hk",
  // Singapore
  "edu.sg",
  // South Korea
  "ac.kr",
  // South Africa
  "ac.za",
  // Cameroon
  "edu.cm",
  // Nigeria
  "edu.ng",
  // Ghana
  "edu.gh",
  // Kenya
  "ac.ke",
  // Brazil
  "edu.br",
  // Mexico
  "edu.mx",
  // Add more academic suffixes here, e.g. "edu.xx",
];

/** Explicit university domains that are not covered by the academic suffixes above. */
export const universityDomains: readonly string[] = [
  // Switzerland
  "ethz.ch", // ETH Zurich
  "epfl.ch", // EPFL
  // Germany
  "tum.de", // Technical University of Munich
  "lmu.de", // LMU Munich
  "rwth-aachen.de", // RWTH Aachen
  // Netherlands
  "tudelft.nl", // TU Delft
  "uva.nl", // University of Amsterdam
  // Sweden
  "kth.se", // KTH Royal Institute of Technology
  "chalmers.se", // Chalmers University of Technology
  // Denmark
  "dtu.dk", // Technical University of Denmark
  // Norway
  "ntnu.no", // Norwegian University of Science and Technology
  // Finland
  "aalto.fi", // Aalto University
  // Add more university domains here, e.g. "example-university.de",
];
