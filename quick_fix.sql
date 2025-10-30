-- Quick fix: Set your profile's organization_id to one of your orgs
-- This should make at least one org visible immediately

-- Your user ID: 32cc3f3e-0f6e-42cb-93a3-dda6b3382faa
-- Your latest org: 89a7b8f7-8581-45cc-b9c7-e7cea0dfbaa5

UPDATE profiles 
SET organization_id = '89a7b8f7-8581-45cc-b9c7-e7cea0dfbaa5',
    organization_role = 'owner'
WHERE id = '32cc3f3e-0f6e-42cb-93a3-dda6b3382faa';









