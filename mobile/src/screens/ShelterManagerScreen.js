import { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { ActivityIndicator, Button, Card, Chip, HelperText, ProgressBar, Surface, Text, TextInput } from 'react-native-paper';
import api from '../services/api';

const { getShelterNeeds, createNeed, updateNeed } = api;

const CATEGORIES = ['food', 'clothing', 'hygiene', 'medical'];
const URGENCIES = ['low', 'medium', 'high', 'critical'];
function ChoiceChip({ label, selected, disabled, onPress }) {
  return (
    <Chip
      selected={selected}
      disabled={disabled}
      onPress={onPress}
      style={{ marginRight: 8, marginBottom: 8 }}
    >
      {label}
    </Chip>
  );
}

function NeedRow({ item, updating, busy, onUpdate }) {
  const needId = item.need_id ?? item.id;
  const urgency = URGENCIES.includes(item.urgency) ? item.urgency : 'low';
  const rawNeeded = Number(item.quantity_needed);
  const rawFulfilled = Number(item.quantity_fulfilled);
  const quantityNeeded = Number.isFinite(rawNeeded) && rawNeeded > 0 ? rawNeeded : 0;
  const quantityFulfilled = Number.isFinite(rawFulfilled) && rawFulfilled >= 0 ? rawFulfilled : 0;
  const progress =
    quantityNeeded > 0
      ? Math.min(1, Math.max(0, quantityFulfilled / quantityNeeded))
      : 0;
  const disabled = busy || needId == null;

  return (
    <Card mode="outlined" style={{ marginBottom: 10 }}>
      <Card.Content>
        <View style={styles.needHeader}>
          <View style={styles.needTitleBlock}>
            <Text variant="titleMedium">{item.item_name}</Text>
            <Text variant="bodySmall" style={{ marginTop: 4 }}>{item.category}</Text>
          </View>
          <Chip>{urgency}</Chip>
        </View>

        <View style={styles.progressHeader}>
          <Text variant="bodySmall">Fulfilled</Text>
          <Text variant="labelMedium">
            {quantityFulfilled} / {quantityNeeded}
          </Text>
        </View>
        <ProgressBar
          progress={progress}
          accessibilityLabel={`Donation progress: ${quantityFulfilled} of ${quantityNeeded}`}
          style={{ marginTop: 6 }}
        />

        <View style={styles.quickActions}>
          <Button
            accessibilityLabel={`Mark one more ${item.item_name} fulfilled`}
            disabled={disabled || quantityFulfilled >= quantityNeeded}
            onPress={() => onUpdate(needId, { quantity_fulfilled: quantityFulfilled + 1 })}
          >
            +1
          </Button>
          {updating && <ActivityIndicator size="small" />}
        </View>

        <Text variant="labelMedium" style={styles.fieldLabel}>Urgency</Text>
        <View style={styles.urgencyOptions}>
          {URGENCIES.map((option) => (
            <Chip
              key={option}
              selected={urgency === option}
              disabled={disabled || urgency === option}
              onPress={() => onUpdate(needId, { urgency: option })}
              style={{ marginRight: 6, marginBottom: 4 }}
            >
              {option}
            </Chip>
          ))}
        </View>
      </Card.Content>
    </Card>
  );
}

export default function ShelterManagerScreen() {
  const [shelterId, setShelterId] = useState('1');
  const [activeShelter, setActiveShelter] = useState(null);
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingNeedId, setUpdatingNeedId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('food');
  const [urgency, setUrgency] = useState('medium');
  const [quantityNeeded, setQuantityNeeded] = useState('10');
  const noticeTimer = useRef(null);

  useEffect(() => () => {
    if (noticeTimer.current) {
      clearTimeout(noticeTimer.current);
    }
  }, []);

  function showNotice(message) {
    if (noticeTimer.current) {
      clearTimeout(noticeTimer.current);
    }
    setNotice(message);
    noticeTimer.current = setTimeout(() => {
      setNotice(null);
      noticeTimer.current = null;
    }, 2600);
  }

  function selectShelter(id) {
    const nextId = String(id);
    if (nextId === shelterId) {
      return;
    }
    setShelterId(nextId);
    setActiveShelter(null);
    setNeeds([]);
    setError(null);
    setNotice(null);
  }

  async function loadShelterNeeds(id = shelterId) {
    const requestedId = String(id).trim();
    if (!/^[1-8]$/.test(requestedId)) {
      setError('Choose a shelter ID from 1 to 8.');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await getShelterNeeds(requestedId);
      setShelterId(requestedId);
      setActiveShelter(data.shelter);
      setNeeds(Array.isArray(data.needs) ? data.needs : []);
      return true;
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to load shelter needs.'
      );
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleNeedUpdate(needId, patch) {
    setUpdatingNeedId(String(needId));
    setError(null);

    try {
      const updatedNeed = await updateNeed(needId, patch);
      setNeeds((currentNeeds) =>
        currentNeeds.map((need) => {
          const currentId = need.need_id ?? need.id;
          return String(currentId) === String(needId) ? updatedNeed : need;
        })
      );
      showNotice(patch.urgency ? 'Urgency updated' : 'Fulfillment updated');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to update this need.'
      );
    } finally {
      setUpdatingNeedId(null);
    }
  }

  async function handleCreateNeed() {
    const parsedQuantity = Number(quantityNeeded);
    if (!activeShelter) {
      setError('Load a shelter before adding a need.');
      return;
    }
    if (!itemName.trim() || !Number.isSafeInteger(parsedQuantity) || parsedQuantity <= 0) {
      setError('Enter an item name and a quantity greater than zero.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await createNeed(shelterId, {
        item_name: itemName.trim(),
        category,
        urgency,
        quantity_needed: parsedQuantity,
      });
      setItemName('');
      const refreshed = await loadShelterNeeds(shelterId);
      showNotice(refreshed ? 'Need added successfully' : 'Need added; refresh the list to see it');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to add this need.'
      );
    } finally {
      setSaving(false);
    }
  }

  const busy = loading || saving || updatingNeedId !== null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Surface style={styles.pageHeader}>
        <Text variant="labelSmall">COMMUNITY DONATION MATCHER</Text>
        <Text variant="headlineSmall">Shelter inventory</Text>
        <Text variant="bodyMedium">Review needs and record incoming donations.</Text>
      </Surface>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <Text variant="titleMedium">Select a shelter</Text>
          <Text variant="labelMedium">ID {shelterId}</Text>
        </View>
        <View style={styles.shelterChoices}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((id) => (
            <ChoiceChip
              key={id}
              label={String(id)}
              selected={shelterId === String(id)}
              disabled={busy}
              onPress={() => selectShelter(id)}
            />
          ))}
        </View>
        <Button
          mode="contained"
          disabled={busy}
          loading={loading}
          onPress={() => loadShelterNeeds(shelterId)}
        >
          Load / refresh needs
        </Button>
      </View>

      {notice && (
        <HelperText type="info" visible accessibilityLiveRegion="polite">{notice}</HelperText>
      )}
      {error && (
        <HelperText type="error" visible accessibilityLiveRegion="polite">{error}</HelperText>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <Text variant="titleMedium">Needs</Text>
          {activeShelter && <Text variant="labelMedium" style={styles.shelterName}>{activeShelter.name}</Text>}
        </View>
        {loading && needs.length === 0 ? (
          <View style={styles.inlineState}>
            <ActivityIndicator size="small" />
            <Text variant="bodyMedium" style={styles.mutedText}>Loading inventory...</Text>
          </View>
        ) : !activeShelter ? (
          <Text variant="bodyMedium" style={styles.mutedText}>Choose a shelter and load its current needs.</Text>
        ) : needs.length === 0 ? (
          <Text variant="bodyMedium" style={styles.mutedText}>No needs have been added for this shelter yet.</Text>
        ) : (
          <View style={styles.needList}>
            {needs.map((need, index) => {
              const needId = need.need_id ?? need.id ?? index;
              return (
                <NeedRow
                  key={String(needId)}
                  item={need}
                  updating={updatingNeedId === String(need.need_id ?? need.id)}
                  busy={busy}
                  onUpdate={handleNeedUpdate}
                />
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">Add a need</Text>
        <TextInput
          mode="outlined"
          label="Item name"
          accessibilityLabel="Item name"
          autoCapitalize="sentences"
          editable={Boolean(activeShelter) && !busy}
          onChangeText={setItemName}
          placeholder="e.g. Canned vegetables"
          style={styles.fieldLabel}
          value={itemName}
        />

        <Text variant="labelMedium" style={styles.fieldLabel}>Category</Text>
        <View style={styles.formChoices}>
          {CATEGORIES.map((option) => (
            <ChoiceChip
              key={option}
              label={option}
              selected={category === option}
              disabled={!activeShelter || busy}
              onPress={() => setCategory(option)}
            />
          ))}
        </View>

        <Text variant="labelMedium" style={styles.fieldLabel}>Urgency</Text>
        <View style={styles.formChoices}>
          {URGENCIES.map((option) => (
            <ChoiceChip
              key={option}
              label={option}
              selected={urgency === option}
              disabled={!activeShelter || busy}
              onPress={() => setUrgency(option)}
            />
          ))}
        </View>

        <TextInput
          mode="outlined"
          label="Quantity needed"
          accessibilityLabel="Quantity needed"
          editable={Boolean(activeShelter) && !busy}
          keyboardType="number-pad"
          onChangeText={setQuantityNeeded}
          placeholder="10"
          style={styles.fieldLabel}
          value={quantityNeeded}
        />

        {!activeShelter && (
          <HelperText type="info" visible>Load a shelter before adding inventory.</HelperText>
        )}
        <Button
          mode="contained"
          disabled={!activeShelter || busy}
          loading={saving}
          onPress={handleCreateNeed}
          style={{ marginTop: 16 }}
        >
          Add need
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 28 },
  pageHeader: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
  section: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 6 },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  shelterChoices: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  shelterName: { flexShrink: 1, marginLeft: 12, textAlign: 'right' },
  mutedText: { paddingVertical: 8 },
  inlineState: { alignItems: 'center', flexDirection: 'row', paddingVertical: 10 },
  needList: { marginTop: 2 },
  needHeader: { alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'space-between' },
  needTitleBlock: { flex: 1, marginRight: 10 },
  progressHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  quickActions: { alignItems: 'center', flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  fieldLabel: { marginTop: 12, marginBottom: 7 },
  urgencyOptions: { flexDirection: 'row', flexWrap: 'wrap' },
  formChoices: { flexDirection: 'row', flexWrap: 'wrap' },
});