INSERT INTO public.tenants (
    id, 
    name, 
    cin, 
    entity_name, 
    incorporation_year, 
    registered_address, 
    corporate_address, 
    email_address, 
    phone_number, 
    website_url
) 
VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'Acme Corporation Ltd',
    'L12345MH2010PLC123456',
    'Acme Corporation Limited',
    2010,
    '123, Green Tower, 4th Floor, Nariman Point, Mumbai, Maharashtra - 400021, India',
    '456, Acme Business Park, Sector 62, Noida, Uttar Pradesh - 201301, India',
    'contact@acmecorp.com',
    '+91-22-12345678',
    'https://www.acmecorp.com'
);

INSERT INTO public.data_sources (id, name) 
VALUES ('789e4567-e89b-12d3-a456-426614174000', 'Excel Upload - January 2024');

INSERT INTO public.emissions_data (
    id,
    tenant_id,
    source_id,
    scope_type,
    category,
    activity_data,
    unit,
    emission_factor,
    ef_source,
    emissions_kg_co2e,
    reporting_period,
    reporting_period_start,
    reporting_period_end,
    region_code,
    quality_score,
    validation_status,
    calculation_metadata
) VALUES (
    '123e4567-e89b-12d3-a456-426614174000',           -- Unique ID for this emission record
    '550e8400-e29b-41d4-a716-446655440000',           -- Links to Acme Corporation (tenant_id)
    '789e4567-e89b-12d3-a456-426614174000',           -- Links to Excel Upload source (source_id)
    '1',                                               -- Scope 1 (Direct emissions)
    'Natural Gas Combustion',                          -- Category
    1500.500000,                                       -- Activity data
    'cubic meters',                                    -- Unit
    2.020000,                                          -- Emission factor
    'DEFRA 2023',                                      -- Emission factor source
    3030.810000,                                       -- Total emissions in kg CO2e
    '2024-01-15',                                      -- Reporting period
    '2024-01-01',                                      -- Period start
    '2024-01-31',                                      -- Period end
    'IN',                                              -- India region
    95,                                                -- Quality score
    'valid',                                           -- Validation status
    '{"calculation_method": "standard", "verified": true, "notes": "Monthly gas consumption for office heating"}'
);