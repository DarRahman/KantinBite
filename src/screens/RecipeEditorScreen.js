import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { showConfirm, showToast } from '../components/AppFeedback';
import { AppHeader } from '../components/AppHeader';
import { AppIcon } from '../components/AppIcon';
import { MarginSimulatorCard } from '../components/MarginSimulatorCard';
import { RecipeBasicsCard } from '../components/RecipeBasicsCard';
import { RecipeIngredientsSection } from '../components/RecipeIngredientsSection';
import { RecipeVisualPicker } from '../components/RecipeVisualPicker';
import { PrimaryButton, ScalePressable } from '../components/UiPrimitives';
import { addProduct, deleteProduct, getProfile } from '../db/storage';
import { COLORS, FONT, RADIUS, SPACING } from '../theme/tokens';
import { calculateHpp } from '../utils/calculations';

const VALID_CATEGORIES = ['Gorengan Gurih', 'Kue Basah', 'Manis'];

const ICON_TO_TYPE = {
  risoles_rogout: 'risoles',
  pastel_sayur: 'pastel',
  pastel_telur: 'pastel',
  dadar_gulung: 'dadar',
  lemper_ayam: 'lemper',
  klepon_pandan: 'klepon',
  donat_kentang: 'donat',
  tahu_isi: 'tahu',
  bolu_kukus: 'bolu',
  aneka_gorengan: 'gorengan',
  aneka_kue: 'kue',
};

const createEmptyIngredient = () => ({
  id: 'ing_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
  name: '',
  qty: '',
  cost: 0,
  icon: 'wheat_flour',
});

/**
 * RecipeEditorScreen — Racik & Edit Resep + Kalkulasi HPP Real-Time & Simulator Margin 30/40/50%.
 * Mendukung unggah foto asli dari HP (expo-document-picker) atau 6 foto studio jajanan.
 */
export const RecipeEditorScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const existing = route?.params?.product || null;
  const isEditing = Boolean(existing && existing.id);

  const [name, setName] = useState(existing?.name || '');
  const [category, setCategory] = useState(
    existing?.category && VALID_CATEGORIES.includes(existing.category)
      ? existing.category
      : 'Gorengan Gurih'
  );
  const [selectedIcon, setSelectedIcon] = useState(
    existing?.icon === 'pastel_telur'
      ? 'pastel_sayur'
      : existing?.icon || 'risoles_rogout'
  );
  const [customImageUri, setCustomImageUri] = useState(
    existing?.customImageUri || null
  );
  const [batchPortions, setBatchPortions] = useState(
    String(existing?.batchPortions || 40)
  );
  const [stock, setStock] = useState(String(existing?.stock ?? 40));
  const [canteenCut, setCanteenCut] = useState(
    String(existing?.canteenCut ?? 300)
  );
  const [sellPrice, setSellPrice] = useState(
    String(existing?.price ?? existing?.retailPrice ?? 1200)
  );

  useEffect(() => {
    if (isEditing) return;
    let active = true;
    getProfile().then((p) => {
      if (active && p && p.defaultCanteenCut != null) {
        setCanteenCut(String(Math.round(Number(p.defaultCanteenCut) || 0)));
      }
    });
    return () => {
      active = false;
    };
  }, [isEditing]);
  const [ingredients, setIngredients] = useState(
    Array.isArray(existing?.ingredients) && existing.ingredients.length > 0
      ? existing.ingredients.map((ing, i) => ({
          ...ing,
          id: ing.id || `ing_${i}`,
          cost: Number(ing.cost) || 0,
        }))
      : [
          {
            id: 'ing_init_1',
            name: 'Tepung & Bahan Utama',
            qty: '500 gram',
            cost: 12000,
            icon: 'wheat_flour',
          },
          {
            id: 'ing_init_2',
            name: 'Isian, Minyak & Gas',
            qty: '1 adonan',
            cost: 12000,
            icon: 'oil_butter',
          },
        ]
  );
  const [selectedMargin, setSelectedMargin] = useState(40);
  const [saving, setSaving] = useState(false);

  const numPortions = Math.max(1, parseInt(batchPortions, 10) || 1);
  const numStock = Math.max(0, parseInt(stock, 10) || 0);
  const numCanteenCut = Math.max(0, parseInt(canteenCut, 10) || 0);
  const numSellPrice = Math.max(0, parseInt(sellPrice, 10) || 0);

  const totalBatchCost = useMemo(
    () => ingredients.reduce((s, ing) => s + (Number(ing.cost) || 0), 0),
    [ingredients]
  );

  const unitHpp = useMemo(
    () => calculateHpp(totalBatchCost, numPortions),
    [totalBatchCost, numPortions]
  );

  const handlePickPhoto = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
        copyToCacheDirectory: true,
      });
      if (res?.canceled) return;
      const pickedUri =
        res?.assets?.[0]?.uri || (res?.type === 'success' ? res.uri : null);
      if (pickedUri) {
        setCustomImageUri(pickedUri);
      }
    } catch {
      showToast({
        title: 'Gagal membuka galeri',
        message: 'Pastikan izin buka galeri foto aktif di HP Anda.',
        tone: 'warning',
      });
    }
  };

  const handleChangeIngredient = (idx, field, val) => {
    setIngredients((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const handleAddIngredient = () => {
    setIngredients((prev) => [...prev, createEmptyIngredient()]);
  };

  const handleRemoveIngredient = (idx) => {
    setIngredients((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    const cleanName = name.trim();
    if (!cleanName) {
      showToast({
        title: 'Nama kue belum diisi',
        message: 'Tulis nama jajanan terlebih dahulu.',
        tone: 'warning',
      });
      return;
    }
    if (numSellPrice <= 0) {
      showToast({
        title: 'Harga jual belum diisi',
        message: 'Masukkan harga jual per kue.',
        tone: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      const cleanedIngredients = ingredients
        .filter((ing) => (ing.name || '').trim() || (Number(ing.cost) || 0) > 0)
        .map((ing, idx) => ({
          id: ing.id || `ing_${Date.now()}_${idx}`,
          name: (ing.name || '').trim() || `Bahan ${idx + 1}`,
          qty: (ing.qty || '').trim() || 'Secukupnya',
          cost: Math.max(0, Math.round(Number(ing.cost) || 0)),
          icon: ing.icon || 'wheat_flour',
        }));

      const finalBatchCost = cleanedIngredients.reduce((s, x) => s + x.cost, 0);
      const finalUnitHpp = calculateHpp(finalBatchCost, numPortions);
      const finalNetProfit = Math.round(
        numSellPrice - finalUnitHpp - numCanteenCut
      );

      await addProduct({
        ...(existing || {}),
        id: existing?.id || 'p_' + Date.now(),
        name: cleanName,
        category,
        icon: selectedIcon,
        type: ICON_TO_TYPE[selectedIcon] || 'risoles',
        customImageUri: customImageUri || undefined,
        batchPortions: numPortions,
        stock: numStock,
        canteenCut: numCanteenCut,
        price: numSellPrice,
        retailPrice: numSellPrice,
        cost: finalUnitHpp,
        unitHpp: finalUnitHpp,
        netProfit: finalNetProfit,
        totalBatchCost: finalBatchCost,
        ingredients: cleanedIngredients,
        ingredientsSummary: cleanedIngredients.map((x) => x.name).join(', '),
      });

      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!isEditing) return;
    showConfirm({
      title: `Hapus ${existing.name}?`,
      message: 'Menu ini akan dihapus dari katalog resep dan daftar kasir.',
      confirmLabel: 'Hapus',
      cancelLabel: 'Batal',
      destructive: true,
      icon: 'trash',
      onConfirm: async () => {
        await deleteProduct(existing.id);
        showToast({
          title: 'Resep dihapus',
          message: `"${existing.name}" telah dihapus dari daftar kue.`,
          tone: 'info',
        });
        navigation.goBack();
      },
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <AppHeader
        title={isEditing ? 'Edit Resep Kue' : 'Racik Resep Baru'}
        onBack={() => navigation.goBack()}
        rightAction={
          isEditing ? (
            <ScalePressable
              scaleTo={0.94}
              onPress={handleDelete}
              accessibilityLabel={`Hapus resep ${existing.name}`}
            >
              <View style={styles.deleteBtn}>
                <AppIcon name="trash" size={15} color={COLORS.accentDanger} />
                <Text style={styles.deleteBtnText}>Hapus</Text>
              </View>
            </ScalePressable>
          ) : null
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 28 },
          ]}
        >
          <RecipeVisualPicker
            selectedIcon={selectedIcon}
            customImageUri={customImageUri}
            onSelectPreset={(key) => {
              setSelectedIcon(key);
              setCustomImageUri(null);
            }}
            onPickGallery={handlePickPhoto}
            onClearCustomPhoto={() => setCustomImageUri(null)}
          />

          <RecipeBasicsCard
            name={name}
            category={category}
            batchPortions={batchPortions}
            stock={stock}
            canteenCut={canteenCut}
            sellPrice={sellPrice}
            onChangeName={setName}
            onChangeCategory={setCategory}
            onChangeBatchPortions={setBatchPortions}
            onChangeStock={setStock}
            onChangeCanteenCut={setCanteenCut}
            onChangeSellPrice={setSellPrice}
          />

          <RecipeIngredientsSection
            ingredients={ingredients}
            totalBatchCost={totalBatchCost}
            onChangeIngredient={handleChangeIngredient}
            onAddIngredient={handleAddIngredient}
            onRemoveIngredient={handleRemoveIngredient}
          />

          <MarginSimulatorCard
            unitHpp={unitHpp}
            canteenCut={numCanteenCut}
            currentPrice={numSellPrice}
            selectedMargin={selectedMargin}
            onSelectMargin={setSelectedMargin}
            onApplyPrice={(suggested) => setSellPrice(String(suggested))}
          />

          <PrimaryButton
            label={isEditing ? 'Simpan Perubahan Resep' : 'Simpan Resep & Harga'}
            icon="check"
            disabled={saving}
            onPress={handleSave}
            style={styles.saveBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.base,
    paddingTop: 10,
    gap: 14,
  },
  deleteBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F3F5',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  deleteBtnText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.accentDanger,
  },
  saveBtn: {
    minHeight: 54,
    marginTop: 4,
  },
});
