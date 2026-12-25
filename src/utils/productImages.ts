import type React from 'react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { Product } from '../types';

import sundarbansHoneyImg from '../assets/images/sundarbans_wild_honey_1797535499576.jpg';
import khulishaHoneyImg from '../assets/images/khulisha_honey_jar_1797761741186.jpg';
import goranForestHoneyImg from '../assets/images/goran_forest_honey_1797761743524.jpg';
import rawHoneycombJarImg from '../assets/images/raw_honeycomb_jar_1797761744349.jpg';
import organicBeeswaxBlockImg from '../assets/images/organic_beeswax_block_1797761744791.jpg';
import keoraBlossomHoneyImg from '../assets/images/keora_blossom_honey_1797761746147.jpg';
import dublarShutkiImg from '../assets/images/dublar_char_shutki_1797535500010.jpg';
import loittaShutkiImg from '../assets/images/loitta_shutki_pack_1797762000532.jpg';
import rupchandaShutkiImg from '../assets/images/rupchanda_shutki_pack_1797761999860.jpg';
import chingriShutkiComboImg from '../assets/images/chingri_shutki_combo_1797762000799.jpg';
import molaKholishaShutkiImg from '../assets/images/mola_kholisha_shutki_1797762004074.jpg';
import chhuriRibbonShutkiImg from '../assets/images/chhuri_ribbon_shutki_1797762001237.jpg';
import coastalSpicesImg from '../assets/images/coastal_chui_spices_1797535498936.jpg';
import chuiJhalStemsImg from '../assets/images/chui_jhal_stems_1797762219865.jpg';
import chuiJhalPowderImg from '../assets/images/chui_jhal_powder_1797762221676.jpg';
import coastalRedChilliesImg from '../assets/images/coastal_red_chillies_1797762225411.jpg';
import gachaChuiRootImg from '../assets/images/gacha_chui_root_1797762853785.jpg';
import chuiCurryMasalaImg from '../assets/images/chui_curry_masala_1797762853531.jpg';
import chuiInfusedOilImg from '../assets/images/chui_infused_oil_1797762853180.jpg';
import chuiDriedSlicesImg from '../assets/images/chui_dried_slices_1797762854890.jpg';
import panchphoronGaramDuoImg from '../assets/images/panchphoron_garam_duo_1797762856588.jpg';
import mustardOilImg from '../assets/images/mustard_oil_bottle_1797535502958.jpg';
import coastalMustardOilImg from '../assets/images/coastal_mustard_oil_1797762223846.jpg';
import kalojiraBlackseedOilImg from '../assets/images/kalojira_blackseed_oil_1797762223897.jpg';
import golpataJaggeryImg from '../assets/images/golpata_palm_jaggery_1797535502811.jpg';
import golpataNalenSyrupImg from '../assets/images/golpata_nalen_syrup_1797762405911.jpg';
import golpataPataliBlockImg from '../assets/images/golpata_patali_block_1797762406830.jpg';
import khejurNolenGurTubImg from '../assets/images/khejur_nolen_gur_tub_1797762408855.jpg';
import golpataGurSandeshImg from '../assets/images/golpata_gur_sandesh_1797762409025.jpg';
import talerPataliJaggeryImg from '../assets/images/taler_patali_jaggery_1797762411082.jpg';
import ecoCraftsImg from '../assets/images/coastal_eco_crafts_1797535502390.jpg';
import hoglaPatiMatRollImg from '../assets/images/hogla_pati_mat_roll_1797762674786.jpg';
import shimulKarpasCottonImg from '../assets/images/shimul_karpas_cotton_1797762676477.jpg';
import coconutWoodCutleryImg from '../assets/images/coconut_wood_cutlery_1797762675919.jpg';
import hoglaReedBasketsImg from '../assets/images/hogla_reed_baskets_1797762676732.jpg';
import shimulCottonPillowsImg from '../assets/images/shimul_cotton_pillows_1797762676106.jpg';
import organicRiceImg from '../assets/images/organic_coastal_rice_1797542493130.jpg';
import coastalRedRiceImg from '../assets/images/coastal_red_rice_1797763046327.jpg';
import kalijiraPolaoRiceImg from '../assets/images/kalijira_polao_rice_1797763047812.jpg';
import heritageBalamRiceImg from '../assets/images/heritage_balam_rice_1797763049440.jpg';
import organicLalChiraImg from '../assets/images/organic_lal_chira_1797763049664.jpg';
import deshiMoshurMoongDalImg from '../assets/images/deshi_moshur_moong_dal_1797763049331.jpg';
import freshCrabFishImg from '../assets/images/fresh_coastal_crab_fish_1797542497028.jpg';
import sundarbansMudCrabImg from '../assets/images/sundarbans_mud_crab_1797763248838.jpg';
import bagdaTigerPrawnImg from '../assets/images/bagda_tiger_prawn_1797763249233.jpg';
import estuaryBhetkiKoralImg from '../assets/images/estuary_bhetki_koral_1797763252148.jpg';
import coastalParsheFishImg from '../assets/images/coastal_parshe_fish_1797763251989.jpg';
import freshSilverRupchandaImg from '../assets/images/fresh_silver_rupchanda_1797763253262.jpg';
import moringaLeafPowderImg from '../assets/images/moringa_leaf_powder_1797763441109.jpg';
import tulsiGingerInfusionImg from '../assets/images/tulsi_ginger_infusion_1797763440711.jpg';
import triphalaAyurvedicJarImg from '../assets/images/triphala_ayurvedic_jar_1797763442079.jpg';
import neemTurmericPackImg from '../assets/images/neem_turmeric_pack_1797763442091.jpg';
import arjunBarkPowderImg from '../assets/images/arjun_bark_powder_1797763442656.jpg';
import sundarbansGheeImg from '../assets/images/sundarbans_ghee_dairy_1797542497824.jpg';
import deshiCowGheeImg from '../assets/images/deshi_cow_ghee_1797763646207.jpg';
import buffaloWhiteGheeImg from '../assets/images/buffalo_white_ghee_1797763647643.jpg';
import matirHariMishtiDoiImg from '../assets/images/matir_hari_mishti_doi_1797763648920.jpg';
import buffaloTokDoiImg from '../assets/images/buffalo_tok_doi_1797763649123.jpg';
import farmhousePaneerBlockImg from '../assets/images/farmhouse_paneer_block_1797763650837.jpg';
import sundarbansPicklesImg from '../assets/images/sundarbans_pickles_jars_1797542498167.jpg';
import coastalMangoAcharImg from '../assets/images/coastal_mango_achar_1797763851394.jpg';
import jolpaiOliveAcharImg from '../assets/images/jolpai_olive_achar_1797763851886.jpg';
import garlicChuiAcharImg from '../assets/images/garlic_chui_achar_1797763852543.jpg';
import keoraFruitAcharImg from '../assets/images/keora_fruit_achar_1797763853927.jpg';
import tetulNagaAcharImg from '../assets/images/tetul_naga_achar_1797763853764.jpg';
import naturalClayImg from '../assets/images/natural_clay_earthenware_1797542498259.jpg';
import terracottaCookingHariImg from '../assets/images/terracotta_cooking_hari_1798209401322.jpg';
import clayCoolingKolshiImg from '../assets/images/clay_cooling_kolshi_1798209402743.jpg';
import terracottaTeaCupsImg from '../assets/images/terracotta_tea_cups_1798209405150.jpg';
import clayPithaKholaImg from '../assets/images/clay_pitha_khola_1798209402656.jpg';
import terracottaDiningThaliImg from '../assets/images/terracotta_dining_thali_1798209404275.jpg';
import coastalGreensBasketImg from '../assets/images/coastal_greens_basket_1798209576048.jpg';
import coastalPumpkinOkraImg from '../assets/images/coastal_pumpkin_okra_1798209576395.jpg';
import paikgachaBombaiChilliImg from '../assets/images/paikgacha_bombai_chilli_1798209576286.jpg';
import coastalSajnaBeansImg from '../assets/images/coastal_sajna_beans_1798209577193.jpg';
import coastalKochurLotiImg from '../assets/images/coastal_kochur_loti_1798209576807.jpg';
import golpataGingerSharbatImg from '../assets/images/golpata_ginger_sharbat_1798209736525.jpg';
import coastalBelConcentrateImg from '../assets/images/coastal_bel_concentrate_1798209736342.jpg';
import tamarindMintCoolerImg from '../assets/images/tamarind_mint_cooler_1798209737793.jpg';
import honeyCitrusElixirImg from '../assets/images/honey_citrus_elixir_1798209739115.jpg';
import aamPoraSharbatImg from '../assets/images/aam_pora_sharbat_1798209739638.jpg';
import artisanSeaSaltImg from '../assets/images/artisan_coastal_sea_salt_1797542498673.jpg';
import unrefinedCoastalSeasaltImg from '../assets/images/unrefined_coastal_seasalt_1798209905114.jpg';
import flakyFinishingSeasaltImg from '../assets/images/flaky_finishing_seasalt_1798209908503.jpg';
import chuiChilliSeasaltImg from '../assets/images/chui_chilli_seasalt_1798209909997.jpg';
import coastalBitLobonImg from '../assets/images/coastal_bit_lobon_1798209910698.jpg';
import smokedGarlicSeasaltImg from '../assets/images/smoked_garlic_seasalt_1798209910697.jpg';

interface KnownCatalogAsset {
  publicPath: string;
  bundledUrl: string;
  stem: string;
}

const KNOWN_CATALOG_ASSETS: KnownCatalogAsset[] = [
  {
    publicPath: '/products/honey-khulisha-raw-500g.jpg',
    bundledUrl: khulishaHoneyImg,
    stem: 'khulisha_honey_jar_1797761741186',
  },
  {
    publicPath: '/products/honey-goran-wild-1kg.jpg',
    bundledUrl: goranForestHoneyImg,
    stem: 'goran_forest_honey_1797761743524',
  },
  {
    publicPath: '/products/sundarbans-wild-honey-comb.jpg',
    bundledUrl: rawHoneycombJarImg,
    stem: 'raw_honeycomb_jar_1797761744349',
  },
  {
    publicPath: '/products/forest-pure-beeswax-500g.jpg',
    bundledUrl: organicBeeswaxBlockImg,
    stem: 'organic_beeswax_block_1797761744791',
  },
  {
    publicPath: '/products/honey-keora-blossom-500g.jpg',
    bundledUrl: keoraBlossomHoneyImg,
    stem: 'keora_blossom_honey_1797761746147',
  },
  {
    publicPath: '/products/sundarbans_wild_honey_1797535499576.jpg',
    bundledUrl: sundarbansHoneyImg,
    stem: 'sundarbans_wild_honey_1797535499576',
  },
  {
    publicPath: '/products/shutki-loitta-vacuum-500g.jpg',
    bundledUrl: loittaShutkiImg,
    stem: 'loitta_shutki_pack_1797762000532',
  },
  {
    publicPath: '/products/shutki-rupchanda-vacuum-400g.jpg',
    bundledUrl: rupchandaShutkiImg,
    stem: 'rupchanda_shutki_pack_1797761999860',
  },
  {
    publicPath: '/products/shutki-chingri-sun-dried-250g.jpg',
    bundledUrl: chingriShutkiComboImg,
    stem: 'chingri_shutki_combo_1797762000799',
  },
  {
    publicPath: '/products/shutki-chepa-traditional-300g.jpg',
    bundledUrl: molaKholishaShutkiImg,
    stem: 'mola_kholisha_shutki_1797762004074',
  },
  {
    publicPath: '/products/shutki-chhuri-ribbon-500g.jpg',
    bundledUrl: chhuriRibbonShutkiImg,
    stem: 'chhuri_ribbon_shutki_1797762001237',
  },
  {
    publicPath: '/products/dublar_char_shutki_1797535500010.jpg',
    bundledUrl: dublarShutkiImg,
    stem: 'dublar_char_shutki_1797535500010',
  },
  {
    publicPath: '/products/spice-chui-jhal-fresh-stems-500g.jpg',
    bundledUrl: chuiJhalStemsImg,
    stem: 'chui_jhal_stems_1797762219865',
  },
  {
    publicPath: '/products/spice-chui-jhal-powder-200g.jpg',
    bundledUrl: chuiJhalPowderImg,
    stem: 'chui_jhal_powder_1797762221676',
  },
  {
    publicPath: '/products/oil-mustard-ghani-cold-pressed-1l.jpg',
    bundledUrl: coastalMustardOilImg,
    stem: 'coastal_mustard_oil_1797762223846',
  },
  {
    publicPath: '/products/coastal-dry-red-chilli-500g.jpg',
    bundledUrl: coastalRedChilliesImg,
    stem: 'coastal_red_chillies_1797762225411',
  },
  {
    publicPath: '/products/oil-blackseed-kalojira-250ml.jpg',
    bundledUrl: kalojiraBlackseedOilImg,
    stem: 'kalojira_blackseed_oil_1797762223897',
  },
  {
    publicPath: '/products/chui-root-premium-gacha-500g.jpg',
    bundledUrl: gachaChuiRootImg,
    stem: 'gacha_chui_root_1797762853785',
  },
  {
    publicPath: '/products/chui-jhal-curry-masala-250g.jpg',
    bundledUrl: chuiCurryMasalaImg,
    stem: 'chui_curry_masala_1797762853531',
  },
  {
    publicPath: '/products/chui-jhal-infused-mustard-oil-500ml.jpg',
    bundledUrl: chuiInfusedOilImg,
    stem: 'chui_infused_oil_1797762853180',
  },
  {
    publicPath: '/products/chui-jhal-dried-slices-200g.jpg',
    bundledUrl: chuiDriedSlicesImg,
    stem: 'chui_dried_slices_1797762854890',
  },
  {
    publicPath: '/products/coastal-panchphoron-garam-combo-400g.jpg',
    bundledUrl: panchphoronGaramDuoImg,
    stem: 'panchphoron_garam_duo_1797762856588',
  },
  {
    publicPath: '/products/coastal_chui_spices_1797535498936.jpg',
    bundledUrl: coastalSpicesImg,
    stem: 'coastal_chui_spices_1797535498936',
  },
  {
    publicPath: '/products/mustard_oil_bottle_1797535502958.jpg',
    bundledUrl: mustardOilImg,
    stem: 'mustard_oil_bottle_1797535502958',
  },
  {
    publicPath: '/products/sweets-golpata-nalen-syrup-500g.jpg',
    bundledUrl: golpataNalenSyrupImg,
    stem: 'golpata_nalen_syrup_1797762405911',
  },
  {
    publicPath: '/products/sweets-golpata-patali-gur-1kg.jpg',
    bundledUrl: golpataPataliBlockImg,
    stem: 'golpata_patali_block_1797762406830',
  },
  {
    publicPath: '/products/sweets-khejur-nolen-gur-liquid-1l.jpg',
    bundledUrl: khejurNolenGurTubImg,
    stem: 'khejur_nolen_gur_tub_1797762408855',
  },
  {
    publicPath: '/products/sweets-golpata-sandesh-500g.jpg',
    bundledUrl: golpataGurSandeshImg,
    stem: 'golpata_gur_sandesh_1797762409025',
  },
  {
    publicPath: '/products/sweets-tal-patali-jaggery-1kg.jpg',
    bundledUrl: talerPataliJaggeryImg,
    stem: 'taler_patali_jaggery_1797762411082',
  },
  {
    publicPath: '/products/golpata_palm_jaggery_1797535502811.jpg',
    bundledUrl: golpataJaggeryImg,
    stem: 'golpata_palm_jaggery_1797535502811',
  },
  {
    publicPath: '/products/craft-hogla-golpata-mat-large.jpg',
    bundledUrl: hoglaPatiMatRollImg,
    stem: 'hogla_pati_mat_roll_1797762674786',
  },
  {
    publicPath: '/products/craft-pure-shimul-karpas-cotton-1kg.jpg',
    bundledUrl: shimulKarpasCottonImg,
    stem: 'shimul_karpas_cotton_1797762676477',
  },
  {
    publicPath: '/products/craft-sundarbans-wood-cutlery-set.jpg',
    bundledUrl: coconutWoodCutleryImg,
    stem: 'coconut_wood_cutlery_1797762675919',
  },
  {
    publicPath: '/products/craft-hogla-storage-baskets-set.jpg',
    bundledUrl: hoglaReedBasketsImg,
    stem: 'hogla_reed_baskets_1797762676732',
  },
  {
    publicPath: '/products/craft-karpas-cotton-pillow-pair.jpg',
    bundledUrl: shimulCottonPillowsImg,
    stem: 'shimul_cotton_pillows_1797762676106',
  },
  {
    publicPath: '/products/coastal_eco_crafts_1797535502390.jpg',
    bundledUrl: ecoCraftsImg,
    stem: 'coastal_eco_crafts_1797535502390',
  },
  {
    publicPath: '/products/rice-coastal-red-dheki-2kg.jpg',
    bundledUrl: coastalRedRiceImg,
    stem: 'coastal_red_rice_1797763046327',
  },
  {
    publicPath: '/products/rice-kalijira-aromatic-2kg.jpg',
    bundledUrl: kalijiraPolaoRiceImg,
    stem: 'kalijira_polao_rice_1797763047812',
  },
  {
    publicPath: '/products/rice-balam-native-khulna-2kg.jpg',
    bundledUrl: heritageBalamRiceImg,
    stem: 'heritage_balam_rice_1797763049440',
  },
  {
    publicPath: '/products/grain-lal-chira-flattened-1kg.jpg',
    bundledUrl: organicLalChiraImg,
    stem: 'organic_lal_chira_1797763049664',
  },
  {
    publicPath: '/products/grain-deshi-moshur-moong-combo-2kg.jpg',
    bundledUrl: deshiMoshurMoongDalImg,
    stem: 'deshi_moshur_moong_dal_1797763049331',
  },
  {
    publicPath: '/products/organic_coastal_rice_1797542493130.jpg',
    bundledUrl: organicRiceImg,
    stem: 'organic_coastal_rice_1797542493130',
  },
  {
    publicPath: '/products/seafood-sundarbans-mud-crab-1kg.jpg',
    bundledUrl: sundarbansMudCrabImg,
    stem: 'sundarbans_mud_crab_1797763248838',
  },
  {
    publicPath: '/products/seafood-bagda-tiger-prawn-1kg.jpg',
    bundledUrl: bagdaTigerPrawnImg,
    stem: 'bagda_tiger_prawn_1797763249233',
  },
  {
    publicPath: '/products/seafood-estuary-bhetki-koral-1kg.jpg',
    bundledUrl: estuaryBhetkiKoralImg,
    stem: 'estuary_bhetki_koral_1797763252148',
  },
  {
    publicPath: '/products/seafood-coastal-parshe-fish-1kg.jpg',
    bundledUrl: coastalParsheFishImg,
    stem: 'coastal_parshe_fish_1797763251989',
  },
  {
    publicPath: '/products/seafood-rupchanda-sea-pomfret-1kg.jpg',
    bundledUrl: freshSilverRupchandaImg,
    stem: 'fresh_silver_rupchanda_1797763253262',
  },
  {
    publicPath: '/products/fresh_coastal_crab_fish_1797542497028.jpg',
    bundledUrl: freshCrabFishImg,
    stem: 'fresh_coastal_crab_fish_1797542497028',
  },
  {
    publicPath: '/products/dairy-deshi-cow-ghee-500g.jpg',
    bundledUrl: deshiCowGheeImg,
    stem: 'deshi_cow_ghee_1797763646207',
  },
  {
    publicPath: '/products/dairy-buffalo-ghee-500g.jpg',
    bundledUrl: buffaloWhiteGheeImg,
    stem: 'buffalo_white_ghee_1797763647643',
  },
  {
    publicPath: '/products/dairy-matir-hari-mishti-doi-1kg.jpg',
    bundledUrl: matirHariMishtiDoiImg,
    stem: 'matir_hari_mishti_doi_1797763648920',
  },
  {
    publicPath: '/products/dairy-buffalo-tok-doi-1kg.jpg',
    bundledUrl: buffaloTokDoiImg,
    stem: 'buffalo_tok_doi_1797763649123',
  },
  {
    publicPath: '/products/dairy-fresh-farmhouse-chhana-paneer-500g.jpg',
    bundledUrl: farmhousePaneerBlockImg,
    stem: 'farmhouse_paneer_block_1797763650837',
  },
  {
    publicPath: '/products/sundarbans_ghee_dairy_1797542497824.jpg',
    bundledUrl: sundarbansGheeImg,
    stem: 'sundarbans_ghee_dairy_1797542497824',
  },
  {
    publicPath: '/products/pickle-tok-jhal-mango-achar-400g.jpg',
    bundledUrl: coastalMangoAcharImg,
    stem: 'coastal_mango_achar_1797763851394',
  },
  {
    publicPath: '/products/pickle-jolpai-olive-mustard-400g.jpg',
    bundledUrl: jolpaiOliveAcharImg,
    stem: 'jolpai_olive_achar_1797763851886',
  },
  {
    publicPath: '/products/pickle-deshi-garlic-chui-400g.jpg',
    bundledUrl: garlicChuiAcharImg,
    stem: 'garlic_chui_achar_1797763852543',
  },
  {
    publicPath: '/products/pickle-keora-sundarbans-tangy-400g.jpg',
    bundledUrl: keoraFruitAcharImg,
    stem: 'keora_fruit_achar_1797763853927',
  },
  {
    publicPath: '/products/pickle-tetul-naga-chilli-400g.jpg',
    bundledUrl: tetulNagaAcharImg,
    stem: 'tetul_naga_achar_1797763853764',
  },
  {
    publicPath: '/products/sundarbans_pickles_jars_1797542498167.jpg',
    bundledUrl: sundarbansPicklesImg,
    stem: 'sundarbans_pickles_jars_1797542498167',
  },
  {
    publicPath: '/products/clay-terracotta-cooking-hari-2l.jpg',
    bundledUrl: terracottaCookingHariImg,
    stem: 'terracotta_cooking_hari_1798209401322',
  },
  {
    publicPath: '/products/clay-cooling-water-kolshi-5l.jpg',
    bundledUrl: clayCoolingKolshiImg,
    stem: 'clay_cooling_kolshi_1798209402743',
  },
  {
    publicPath: '/products/clay-artisan-tea-kulhad-set-6.jpg',
    bundledUrl: terracottaTeaCupsImg,
    stem: 'terracotta_tea_cups_1798209405150',
  },
  {
    publicPath: '/products/clay-traditional-pitha-tawa-saj.jpg',
    bundledUrl: clayPithaKholaImg,
    stem: 'clay_pitha_khola_1798209402656',
  },
  {
    publicPath: '/products/clay-dining-plate-bowl-set.jpg',
    bundledUrl: terracottaDiningThaliImg,
    stem: 'terracotta_dining_thali_1798209404275',
  },
  {
    publicPath: '/products/natural_clay_earthenware_1797542498259.jpg',
    bundledUrl: naturalClayImg,
    stem: 'natural_clay_earthenware_1797542498259',
  },
  {
    publicPath: '/products/salt-sundarbans-unrefined-sea-1kg.jpg',
    bundledUrl: unrefinedCoastalSeasaltImg,
    stem: 'unrefined_coastal_seasalt_1798209905114',
  },
  {
    publicPath: '/products/salt-flaky-finishing-fleur-250g.jpg',
    bundledUrl: flakyFinishingSeasaltImg,
    stem: 'flaky_finishing_seasalt_1798209908503',
  },
  {
    publicPath: '/products/salt-chui-jhal-smoked-sea-250g.jpg',
    bundledUrl: chuiChilliSeasaltImg,
    stem: 'chui_chilli_seasalt_1798209909997',
  },
  {
    publicPath: '/products/salt-coastal-bit-lobon-black-400g.jpg',
    bundledUrl: coastalBitLobonImg,
    stem: 'coastal_bit_lobon_1798209910698',
  },
  {
    publicPath: '/products/salt-mangrove-wood-smoked-250g.jpg',
    bundledUrl: smokedGarlicSeasaltImg,
    stem: 'smoked_garlic_seasalt_1798209910697',
  },
  {
    publicPath: '/products/artisan_coastal_sea_salt_1797542498673.jpg',
    bundledUrl: artisanSeaSaltImg,
    stem: 'artisan_coastal_sea_salt_1797542498673',
  },
  {
    publicPath: '/products/herbal-moringa-sajna-leaf-200g.jpg',
    bundledUrl: moringaLeafPowderImg,
    stem: 'moringa_leaf_powder_1797763441109',
  },
  {
    publicPath: '/products/herbal-sundarbans-tulsi-ginger-tea-150g.jpg',
    bundledUrl: tulsiGingerInfusionImg,
    stem: 'tulsi_ginger_infusion_1797763440711',
  },
  {
    publicPath: '/products/herbal-triphala-ayurvedic-250g.jpg',
    bundledUrl: triphalaAyurvedicJarImg,
    stem: 'triphala_ayurvedic_jar_1797763442079',
  },
  {
    publicPath: '/products/herbal-neem-leaf-skin-powder-200g.jpg',
    bundledUrl: neemTurmericPackImg,
    stem: 'neem_turmeric_pack_1797763442091',
  },
  {
    publicPath: '/products/herbal-arjun-bark-wellness-250g.jpg',
    bundledUrl: arjunBarkPowderImg,
    stem: 'arjun_bark_powder_1797763442656',
  },
  {
    publicPath: '/products/sundarbans-herbal-wellness.svg',
    bundledUrl: '/products/sundarbans-herbal-wellness.svg',
    stem: 'sundarbans-herbal-wellness',
  },
  {
    publicPath: '/products/veggie-coastal-lal-kolmi-greens-bundle.jpg',
    bundledUrl: coastalGreensBasketImg,
    stem: 'coastal_greens_basket_1798209576048',
  },
  {
    publicPath: '/products/veggie-saline-coastal-okra-gourd-2kg.jpg',
    bundledUrl: coastalPumpkinOkraImg,
    stem: 'coastal_pumpkin_okra_1798209576395',
  },
  {
    publicPath: '/products/veggie-paikgacha-bombai-green-chilli-500g.jpg',
    bundledUrl: paikgachaBombaiChilliImg,
    stem: 'paikgacha_bombai_chilli_1798209576286',
  },
  {
    publicPath: '/products/veggie-coastal-drumstick-sajna-1kg.jpg',
    bundledUrl: coastalSajnaBeansImg,
    stem: 'coastal_sajna_beans_1798209577193',
  },
  {
    publicPath: '/products/veggie-native-taro-kochu-loti-1kg.jpg',
    bundledUrl: coastalKochurLotiImg,
    stem: 'coastal_kochur_loti_1798209576807',
  },
  {
    publicPath: '/products/coastal-organic-veggies.svg',
    bundledUrl: '/products/coastal-organic-veggies.svg',
    stem: 'coastal-organic-veggies',
  },
  {
    publicPath: '/products/bev-golpata-ginger-sharbat-500ml.jpg',
    bundledUrl: golpataGingerSharbatImg,
    stem: 'golpata_ginger_sharbat_1798209736525',
  },
  {
    publicPath: '/products/bev-coastal-woodapple-bel-500ml.jpg',
    bundledUrl: coastalBelConcentrateImg,
    stem: 'coastal_bel_concentrate_1798209736342',
  },
  {
    publicPath: '/products/bev-tamarind-mint-cooler-500ml.jpg',
    bundledUrl: tamarindMintCoolerImg,
    stem: 'tamarind_mint_cooler_1798209737793',
  },
  {
    publicPath: '/products/bev-honey-citrus-immunity-500ml.jpg',
    bundledUrl: honeyCitrusElixirImg,
    stem: 'honey_citrus_elixir_1798209739115',
  },
  {
    publicPath: '/products/bev-raw-mango-aam-panna-500ml.jpg',
    bundledUrl: aamPoraSharbatImg,
    stem: 'aam_pora_sharbat_1798209739638',
  },
  {
    publicPath: '/products/coastal-natural-beverages.svg',
    bundledUrl: '/products/coastal-natural-beverages.svg',
    stem: 'coastal-natural-beverages',
  },
];

const BUNDLED_PRODUCT_BY_ID = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));
const BUNDLED_PRODUCT_BY_TITLE = new Map<string, Product>(
  PRODUCTS.map((p) => [p.title.trim().toLowerCase(), p])
);
const BUNDLED_IMAGE_BY_CATEGORY = new Map<string, string>(
  CATEGORIES.map((c) => [String(c.id), c.image])
);

const DEFAULT_FALLBACK_IMAGE = sundarbansHoneyImg;
const DEFAULT_PUBLIC_IMAGE = '/products/sundarbans_wild_honey_1797535499576.jpg';

/**
 * Returns true if the URL points to a dev-only filesystem or source path that will 404 in production.
 */
export function isDevFilesystemPath(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return (
    lower.startsWith('/app/') ||
    lower.startsWith('/src/') ||
    lower.startsWith('/@fs/') ||
    lower.startsWith('/workspace/') ||
    lower.startsWith('/home/') ||
    lower.startsWith('/users/') ||
    lower.startsWith('file://') ||
    /^[a-z]:[\\/]/i.test(trimmed) ||
    lower.includes('/app/applet/') ||
    lower.includes('/src/assets/')
  );
}

/**
 * Validates that a URL is safe and publicly renderable (blocks javascript:, data:, and dev filesystem paths).
 */
export function isValidRenderableImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || isDevFilesystemPath(trimmed)) return false;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return false;
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function matchKnownCatalogAsset(rawUrl: string): KnownCatalogAsset | null {
  const normalized = rawUrl.trim().toLowerCase();
  if (!normalized) return null;

  for (const asset of KNOWN_CATALOG_ASSETS) {
    if (
      normalized === asset.publicPath.toLowerCase() ||
      normalized === asset.bundledUrl.toLowerCase() ||
      normalized.includes(asset.stem.toLowerCase())
    ) {
      return asset;
    }
  }
  return null;
}

export interface ProductImageRef {
  id?: string;
  title?: string;
  category?: string;
  image?: string | null;
}

/**
 * Finds the guaranteed bundled/public catalog fallback image for any product by ID, title, or category.
 */
export function getBundledFallbackImage(product?: ProductImageRef | null): string {
  if (product) {
    if (product.id) {
      const byId = BUNDLED_PRODUCT_BY_ID.get(product.id);
      if (byId?.image) return byId.image;
    }
    if (product.title) {
      const byTitle = BUNDLED_PRODUCT_BY_TITLE.get(product.title.trim().toLowerCase());
      if (byTitle?.image) return byTitle.image;
    }
    if (product.category) {
      const byCat = BUNDLED_IMAGE_BY_CATEGORY.get(String(product.category));
      if (byCat) return byCat;
    }
  }
  return DEFAULT_FALLBACK_IMAGE;
}

/**
 * Resolves any product image URL into a guaranteed renderable URL for the browser.
 * Automatically repairs /app/applet/... or /src/... dev paths to bundled/public catalog assets.
 */
export function resolveProductImageUrl(
  rawUrl: string | null | undefined,
  product?: ProductImageRef | null
): string {
  const candidate = typeof rawUrl === 'string' ? rawUrl.trim() : '';

  if (candidate) {
    // If it matches a known built-in asset (including broken /app/applet/... paths), return the bundled asset URL
    const matchedAsset = matchKnownCatalogAsset(candidate);
    if (matchedAsset) {
      return matchedAsset.bundledUrl;
    }

    // Preserve valid remote URLs (e.g., Cloudinary https://res.cloudinary.com/...) or valid public paths
    if (isValidRenderableImageUrl(candidate)) {
      return candidate;
    }
  }

  return getBundledFallbackImage(product);
}

/**
 * Resolves a product's image gallery to clean, deduplicated, renderable URLs.
 */
export function resolveProductGalleryUrls(
  rawGallery: unknown,
  primaryImage: string | null | undefined,
  product?: ProductImageRef | null
): string[] {
  const resolvedPrimary = resolveProductImageUrl(primaryImage, product);
  const result: string[] = [];

  if (resolvedPrimary) {
    result.push(resolvedPrimary);
  }

  if (Array.isArray(rawGallery)) {
    for (const entry of rawGallery) {
      if (typeof entry !== 'string' || !entry.trim()) continue;
      const matchedAsset = matchKnownCatalogAsset(entry);
      const cleanUrl = matchedAsset
        ? matchedAsset.bundledUrl
        : isValidRenderableImageUrl(entry)
        ? entry.trim()
        : '';
      if (cleanUrl && !result.includes(cleanUrl)) {
        result.push(cleanUrl);
      }
    }
  }

  return result;
}

/**
 * Normalizes an image URL for persistence in Supabase or Firestore.
 * NEVER stores /app/applet/... or /src/... dev paths; converts built-in assets to permanent /products/... URLs
 * and preserves valid external/Cloudinary https:// URLs unchanged.
 */
export function sanitizeImageUrlForStorage(
  rawUrl: string | null | undefined,
  product?: ProductImageRef | null
): string {
  const candidate = typeof rawUrl === 'string' ? rawUrl.trim() : '';

  if (candidate) {
    const matchedAsset = matchKnownCatalogAsset(candidate);
    if (matchedAsset) {
      return matchedAsset.publicPath;
    }

    if (isValidRenderableImageUrl(candidate)) {
      return candidate;
    }
  }

  const fallbackBundled = getBundledFallbackImage(product);
  const fallbackAsset = matchKnownCatalogAsset(fallbackBundled);
  return fallbackAsset ? fallbackAsset.publicPath : DEFAULT_PUBLIC_IMAGE;
}

/**
 * Sanitizes a gallery array for persistence in Supabase/Firestore so dev paths are never stored.
 */
export function sanitizeGalleryForStorage(
  rawGallery: unknown,
  primaryImage: string | null | undefined,
  product?: ProductImageRef | null
): string[] {
  const safePrimary = sanitizeImageUrlForStorage(primaryImage, product);
  const result: string[] = [];

  if (safePrimary) {
    result.push(safePrimary);
  }

  if (Array.isArray(rawGallery)) {
    for (const entry of rawGallery) {
      if (typeof entry !== 'string' || !entry.trim()) continue;
      const matchedAsset = matchKnownCatalogAsset(entry);
      const safeUrl = matchedAsset
        ? matchedAsset.publicPath
        : isValidRenderableImageUrl(entry)
        ? entry.trim()
        : '';
      if (safeUrl && !result.includes(safeUrl)) {
        result.push(safeUrl);
      }
    }
  }

  return result;
}

/**
 * Universal img onError handler that swaps broken product images to their bundled catalog fallback
 * without risking infinite error loops.
 */
export function handleProductImageError(
  event: React.SyntheticEvent<HTMLImageElement>,
  product?: ProductImageRef | null
): void {
  const img = event.currentTarget;
  if (img.dataset.posFallbackApplied === '1') return;

  const fallback = getBundledFallbackImage(product);
  img.dataset.posFallbackApplied = '1';
  if (img.src !== fallback) {
    img.src = fallback;
  }
}
