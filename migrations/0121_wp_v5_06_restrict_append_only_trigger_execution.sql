BEGIN;

REVOKE ALL ON FUNCTION symphony.reject_asset_lifecycle_mutation() FROM PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_business_plan_mutation() FROM PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_buyer_sales_mutation() FROM PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_cashbook_mutation() FROM PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_equipment_lifecycle_mutation() FROM PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_inventory_genealogy_mutation() FROM PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_project_finance_mutation() FROM PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_requirement_catalogue_mutation() FROM PUBLIC;

COMMIT;
