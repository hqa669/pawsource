#!/bin/bash
# =============================================================================
# Weekly Consistency Audit — run every Friday (30 min)
# =============================================================================
# Usage: ./scripts/weekly-audit.sh
# =============================================================================

set -e

echo "=========================================="
echo "PawSource Weekly Consistency Audit"
echo "$(date)"
echo "=========================================="
echo ""

# --- 1. Check for 'any' types ---
echo "1. Checking for 'any' type usage..."
ANY_COUNT=$(grep -r ': any' --include="*.ts" --include="*.tsx" packages/ services/ apps/ 2>/dev/null | grep -v node_modules | grep -v '.test.' | grep -v 'eslint' | wc -l)
if [ "$ANY_COUNT" -gt 0 ]; then
  echo "   WARNING: Found $ANY_COUNT occurrences of ': any'"
  grep -rn ': any' --include="*.ts" --include="*.tsx" packages/ services/ apps/ 2>/dev/null | grep -v node_modules | grep -v '.test.' | grep -v 'eslint' | head -10
else
  echo "   OK: No 'any' types found"
fi
echo ""

# --- 2. Check for console.log ---
echo "2. Checking for console.log usage..."
CONSOLE_COUNT=$(grep -r 'console\.log' --include="*.ts" --include="*.tsx" services/ apps/ 2>/dev/null | grep -v node_modules | grep -v '.test.' | wc -l)
if [ "$CONSOLE_COUNT" -gt 0 ]; then
  echo "   WARNING: Found $CONSOLE_COUNT occurrences of console.log"
  grep -rn 'console\.log' --include="*.ts" --include="*.tsx" services/ apps/ 2>/dev/null | grep -v node_modules | grep -v '.test.' | head -10
else
  echo "   OK: No console.log found"
fi
echo ""

# --- 3. Check for raw Prisma usage outside repositories ---
echo "3. Checking for Prisma usage outside repository files..."
PRISMA_LEAK=$(grep -r 'prisma\.' --include="*.ts" services/ 2>/dev/null | grep -v node_modules | grep -v '.repository.' | grep -v '.module.' | grep -v '.test.' | grep -v 'prisma.service' | wc -l)
if [ "$PRISMA_LEAK" -gt 0 ]; then
  echo "   WARNING: Found $PRISMA_LEAK Prisma calls outside repositories"
  grep -rn 'prisma\.' --include="*.ts" services/ 2>/dev/null | grep -v node_modules | grep -v '.repository.' | grep -v '.module.' | grep -v '.test.' | grep -v 'prisma.service' | head -10
else
  echo "   OK: Prisma usage is confined to repositories"
fi
echo ""

# --- 4. Check for TODO/FIXME accumulation ---
echo "4. Counting TODO/FIXME comments..."
TODO_COUNT=$(grep -r 'TODO\|FIXME\|HACK\|XXX' --include="*.ts" --include="*.tsx" packages/ services/ apps/ 2>/dev/null | grep -v node_modules | wc -l)
echo "   Found $TODO_COUNT TODO/FIXME/HACK/XXX comments"
if [ "$TODO_COUNT" -gt 20 ]; then
  echo "   WARNING: Tech debt is accumulating. Review and resolve."
fi
echo ""

# --- 5. Check for local type definitions that should be shared ---
echo "5. Checking for duplicate type definitions..."
DUPES=$(grep -r 'interface Order ' --include="*.ts" services/ 2>/dev/null | grep -v node_modules | grep -v '.test.' | wc -l)
if [ "$DUPES" -gt 0 ]; then
  echo "   WARNING: Found $DUPES local Order interface definitions (should use @pawsource/types)"
  grep -rn 'interface Order ' --include="*.ts" services/ 2>/dev/null | grep -v node_modules | grep -v '.test.'
else
  echo "   OK: No duplicate Order types found"
fi
echo ""

# --- 6. Check test coverage ---
echo "6. Running test coverage check..."
echo "   (Run 'pnpm test:coverage' separately for full report)"
echo ""

# --- 7. Check for missing error handling ---
echo "7. Checking for unhandled async operations..."
UNHANDLED=$(grep -r 'await ' --include="*.ts" services/ 2>/dev/null | grep -v node_modules | grep -v '.test.' | grep -v 'try' | grep -v 'catch' | grep -v '\.catch' | wc -l)
echo "   Found $UNHANDLED await statements (verify they're in try/catch blocks)"
echo ""

# --- Summary ---
echo "=========================================="
echo "Audit complete. Review warnings above."
echo "=========================================="
