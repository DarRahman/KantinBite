import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Linking,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Clipboard from 'expo-clipboard';
import { showToast } from '../components/AppFeedback';
import { AppHeader } from '../components/AppHeader';
import { AppIcon } from '../components/AppIcon';
import { PrimaryButton, StatusBadge } from '../components/UiPrimitives';
import { getCachedShopSnapshot, getProfile } from '../db/storage';
import { COLORS, FONT, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { resolveReceiptFooter } from '../utils/calculations';
import { formatDateIndo, formatRupiah, formatTime24 } from '../utils/formatters';

const formatWaNumber = (raw = '') => {
  const digits = String(raw).replace(/[^0-9]/g, '');
  if (!digits) return '';
  return digits.startsWith('0') ? '62' + digits.slice(1) : digits;
};

/**
 * ReceiptScreen — Struk resi digital modern untuk Kasir Lapak maupun Setoran Titip Kantin Multi-Kue,
 * lengkap dengan tombol Kirim ke WhatsApp dan Salin Teks Nota.
 */
export const ReceiptScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const params = route?.params || {};
  const isConsignment = params.type === 'consignment';
  const isPaid = params.isPaid !== false;
  const isQris = !isConsignment && params.paymentMethod === 'qris';

  const [profile, setProfile] = useState(
    () =>
      getCachedShopSnapshot().profile || {
        businessName: 'Dapur Berkah Bunda',
        ownerName: 'Bunda Sumiati',
        phone: '081234567890',
        address: 'Jl. Kartini No. 18, Kejaksan',
      }
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    getProfile().then((p) => {
      if (active && p) setProfile(p);
    });
    return () => {
      active = false;
    };
  }, []);

  const createdDate = params.createdAt ? new Date(params.createdAt) : new Date();
  const dateLabel = formatDateIndo(createdDate);
  const timeLabel = formatTime24(createdDate);
  const noteCode = params.noteCode || '#KB-000101';
  const items = Array.isArray(params.items) ? params.items : [];
  const totalAmount = Number(params.totalAmount) || 0;

  const showAddress = profile?.receiptShowAddress !== false && Boolean(profile?.address);
  const showPhone = profile?.receiptShowPhone !== false && Boolean(profile?.phone);
  const footerNote = resolveReceiptFooter(profile?.receiptFooter);

  const receiptText = useMemo(() => {
    const lines = [`*${profile.businessName}*`];
    if (showAddress) lines.push(profile.address);
    if (showPhone) lines.push(`WA: ${profile.phone}`);
    lines.push(`No. Nota: ${noteCode}`);
    lines.push(`Tanggal: ${dateLabel}, ${timeLabel}`);
    if (isConsignment && params.partnerName) {
      lines.push(`Mitra: ${params.partnerName} (${params.picName || ''})`);
    }
    lines.push('------------------------------');
    items.forEach((it) => {
      if (isConsignment) {
        lines.push(
          `${it.name}\n  Titip ${it.initialQty} | Retur ${it.returnQty} | Laku ${it.soldQty} × ${formatRupiah(it.unitNetPrice)} = ${formatRupiah(it.subtotal)}`
        );
      } else {
        lines.push(
          `${it.name} (${it.qty} × ${formatRupiah(it.price)}) = ${formatRupiah(it.subtotal)}`
        );
      }
    });
    lines.push('------------------------------');
    lines.push(`*Total: ${formatRupiah(totalAmount)}*`);
    if (!isConsignment) {
      lines.push(`Pembayaran: ${isQris ? 'QRIS' : 'Tunai'}`);
      if (!isQris && params.cashReceived != null) {
        lines.push(`Tunai: ${formatRupiah(params.cashReceived)}`);
        lines.push(`Kembalian: ${formatRupiah(params.changeAmount || 0)}`);
      }
    }
    lines.push(
      `Status: ${isPaid ? (isQris ? 'LUNAS QRIS' : 'LUNAS TUNAI') : 'CATAT PIUTANG'}`
    );
    if (footerNote) {
      lines.push(`\n${footerNote}`);
    }
    return lines.join('\n');
  }, [
    profile,
    showAddress,
    showPhone,
    footerNote,
    noteCode,
    dateLabel,
    timeLabel,
    isConsignment,
    isQris,
    params,
    items,
    totalAmount,
    isPaid,
  ]);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(receiptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleSendWhatsApp = () => {
    const encoded = encodeURIComponent(receiptText);
    const partnerWa = formatWaNumber(params.partnerPhone);
    const url = partnerWa
      ? `https://wa.me/${partnerWa}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    Linking.openURL(url).catch(() => {
      showToast({
        title: 'WhatsApp tidak ditemukan',
        message: 'Teks nota sudah bisa Anda salin lewat tombol Salin Teks Nota.',
        tone: 'warning',
      });
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />

      <AppHeader
        title="Nota Digital"
        subtitle={isConsignment ? 'Setoran Titip Kantin' : 'Penjualan Kasir Lapak'}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 24 },
        ]}
      >
        <View style={styles.receiptCard}>
          {/* Header Dapur */}
          <View style={styles.receiptTop}>
            <View style={styles.checkBadge}>
              <AppIcon
                name={isPaid ? 'check' : 'file-text'}
                size={22}
                color={isPaid ? COLORS.accentEmerald : COLORS.accentDanger}
              />
            </View>
            <Text style={styles.bizName}>{profile.businessName}</Text>
            {showAddress ? (
              <Text style={styles.bizSub}>{profile.address}</Text>
            ) : null}
            {showPhone ? (
              <Text style={styles.bizSub}>WA: {profile.phone}</Text>
            ) : null}
            <StatusBadge
              label={
                isPaid ? (isQris ? 'LUNAS QRIS' : 'LUNAS TUNAI') : 'CATAT PIUTANG'
              }
              tone={isPaid ? (isQris ? 'pandan' : 'success') : 'danger'}
              style={styles.statusBadge}
            />
          </View>

          <View style={styles.dashedDivider} />

          {/* Metadata Nota */}
          <View style={styles.metaGrid}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Nomor Nota</Text>
              <Text style={styles.metaVal}>{noteCode}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Waktu</Text>
              <Text style={styles.metaVal}>
                {dateLabel} ({timeLabel})
              </Text>
            </View>
            {!isConsignment ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Pembayaran</Text>
                <Text style={styles.metaVal}>
                  {isQris ? 'QRIS (Non-Tunai)' : 'Tunai'}
                </Text>
              </View>
            ) : null}
            {isConsignment && params.partnerName ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Mitra Kantin</Text>
                <Text style={styles.metaVal}>{params.partnerName}</Text>
              </View>
            ) : null}
            {isConsignment && params.picName ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Pengurus</Text>
                <Text style={styles.metaVal}>{params.picName}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.dashedDivider} />

          {/* Rincian Item */}
          <Text style={styles.itemsTitle}>Rincian Jajanan</Text>
          {items.map((it, idx) => (
            <View
              key={`${it.id || it.productId || idx}_${idx}`}
              style={[
                styles.itemRow,
                idx < items.length - 1 && styles.itemDivider,
              ]}
            >
              <View style={styles.itemLeft}>
                <Text style={styles.itemName}>{it.name}</Text>
                {isConsignment ? (
                  <Text style={styles.itemDetail}>
                    Titip {it.initialQty}, retur {it.returnQty}, laku {it.soldQty} ×{' '}
                    {formatRupiah(it.unitNetPrice)}
                  </Text>
                ) : (
                  <Text style={styles.itemDetail}>
                    {it.qty} × {formatRupiah(it.price)}
                  </Text>
                )}
              </View>
              <Text style={styles.itemSub}>{formatRupiah(it.subtotal)}</Text>
            </View>
          ))}

          <View style={styles.dashedDivider} />

          {/* Total & Kembalian */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              {isConsignment ? 'Total Setor Bersih' : 'Total Belanja'}
            </Text>
            <Text style={styles.totalVal}>{formatRupiah(totalAmount)}</Text>
          </View>

          {!isConsignment && !isQris && params.cashReceived != null ? (
            <View style={styles.cashMeta}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Uang Diterima</Text>
                <Text style={styles.metaVal}>{formatRupiah(params.cashReceived)}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Kembalian</Text>
                <Text style={[styles.metaVal, { color: COLORS.accentEmerald }]}>
                  {formatRupiah(params.changeAmount || 0)}
                </Text>
              </View>
            </View>
          ) : null}

          {footerNote ? (
            <>
              <View style={styles.dashedDivider} />
              <Text style={styles.footerText}>{footerNote}</Text>
            </>
          ) : null}
        </View>

        {/* Tombol Aksi */}
        <View style={styles.actionsWrap}>
          <PrimaryButton
            label="Kirim ke WhatsApp"
            icon="whatsapp"
            iconPosition="left"
            variant="whatsapp"
            onPress={handleSendWhatsApp}
          />
          <PrimaryButton
            label={copied ? 'Teks Nota Tersalin' : 'Salin Teks Nota'}
            icon={copied ? 'check' : 'copy'}
            iconPosition="left"
            variant="outline"
            onPress={handleCopy}
          />
          <PrimaryButton
            label="Kembali ke Beranda"
            variant="soft"
            onPress={() => navigation.navigate('Dashboard', { tabDirection: 'left' })}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  scrollContent: {
    paddingHorizontal: SPACING.base,
    paddingTop: 6,
  },
  receiptCard: {
    backgroundColor: COLORS.bgPure,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  receiptTop: {
    alignItems: 'center',
  },
  checkBadge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  bizName: {
    fontFamily: FONT.extraBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.inkPrimary,
    textAlign: 'center',
  },
  bizSub: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  statusBadge: {
    alignSelf: 'center',
    marginTop: 10,
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    marginVertical: 16,
  },
  metaGrid: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaLabel: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
  },
  metaVal: {
    fontFamily: FONT.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
    flexShrink: 1,
  },
  itemsTitle: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkSecondary,
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 9,
    gap: 10,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  itemLeft: {
    flex: 1,
  },
  itemName: {
    fontFamily: FONT.semiBold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
  },
  itemDetail: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  itemSub: {
    fontFamily: FONT.bold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  totalVal: {
    fontFamily: FONT.extraBold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  cashMeta: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: 6,
  },
  footerText: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
    textAlign: 'center',
  },
  actionsWrap: {
    marginTop: 18,
    gap: 10,
  },
});
