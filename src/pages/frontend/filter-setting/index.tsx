

import { Box, Checkbox, Collapse, Grid, IconButton, MenuItem, Select, SelectChangeEvent, Switch, Tab, Tabs, Tooltip, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { appErrors } from 'src/AppConstants';
import { H5Bold, H6, Label16Regular, PrimaryLabel } from 'src/componets/typography';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import { FilterItemScope, FilterMasterKey, FilterType, FilterTypeRange, FilterTypeSingle, FilterTypeWithoutRange } from 'src/data/enum';
import { GET_FILTER_MASTER_LIST, GET_FILTER_SETTING, UPDATE_FILTER_SETTING } from 'src/services/AdminServices';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import ProductDiamondSwitch from './_toggle';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import WebButton from 'src/componets/Button';
import NoFilterIcon from 'src/componets/Icons/no-filterIcon';
import { useRouter } from 'next/router';
import { usePermissions } from 'src/customComponents/IsDisabled';

interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function a11yProps(index: number) {
    return {
        id: `vertical-tab-${index}`,
        'aria-controls': `vertical-tabpanel-${index}`,
    };
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`vertical-tabpanel-${index}`}
            aria-labelledby={`vertical-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

const tabsData = [
    { id: 0, name: 'Setting Style', key: FilterMasterKey.SettingStyle },
    { id: 1, name: 'Diamond Shape', key: FilterMasterKey.DiamondShape },
    { id: 2, name: 'Category', key: FilterMasterKey.Category },
    { id: 3, name: 'Metal', key: FilterMasterKey.Metal },
    { id: 4, name: 'Collection', key: FilterMasterKey.Collection },
    { id: 5, name: 'Gender', key: FilterMasterKey.Gender },
    { id: 6, name: 'Brand', key: FilterMasterKey.Brand },
    { id: 7, name: 'Color', key: FilterMasterKey.DiamondColor },
    { id: 8, name: 'Clarity', key: FilterMasterKey.DiamondClarity },
    { id: 9, name: 'Diamond Weight', key: FilterMasterKey.DiamondWeight },
    { id: 10, name: 'Price', key: FilterMasterKey.Price },
    { id: 11, name: 'Stone', key: FilterMasterKey.Stone },
    { id: 12, name: 'Cut', key: FilterMasterKey.cut },
    { id: 13, name: 'Item Size', key: FilterMasterKey.ItemSize },
    { id: 14, name: 'Item Length', key: FilterMasterKey.ItemLength },
    { id: 15, name: 'Metal Tone', key: FilterMasterKey.MetalTone },
    { id: 16, name: 'Fluorescence Intensity', key: FilterMasterKey.FluorescenceIntensity },
    { id: 17, name: 'Fluorescence Color', key: FilterMasterKey.FluorescenceColor },
    { id: 18, name: 'Fancy Color', key: FilterMasterKey.FancyColor },
    { id: 19, name: 'Fancy Color Intensity', key: FilterMasterKey.FancyColorIntensity },
    { id: 20, name: 'Fancy Color Overtone', key: FilterMasterKey.FancyColorOvertone },
    { id: 21, name: 'Girdle Thin', key: FilterMasterKey.GirdleThin },
    { id: 22, name: 'Girdle Thick', key: FilterMasterKey.GirdleThick },
    { id: 23, name: 'Girdle Condition', key: FilterMasterKey.GirdleCondition },
    { id: 24, name: 'Polish', key: FilterMasterKey.Polish },
    { id: 25, name: 'Symmetry', key: FilterMasterKey.Symmetry },
    { id: 26, name: 'Shade', key: FilterMasterKey.Shade },
    { id: 27, name: 'Certificate', key: FilterMasterKey.Certificate },
    { id: 28, name: 'Lab', key: FilterMasterKey.Lab },
    { id: 29, name: 'Milky', key: FilterMasterKey.Milky },
    { id: 30, name: 'BGM', key: FilterMasterKey.BGM },
    { id: 31, name: 'Hearts & Arrows', key: FilterMasterKey.HandA },
    { id: 32, name: 'Growth Type', key: FilterMasterKey.GrowthType },
];

const genderData = [
    { id: 1, name: 'Men' },
    { id: 2, name: 'Women' },
    { id: 3, name: 'Unisex' },
]

const FilterSetting = () => {

    // ---- state ----
    const [tabIndex, setTabIndex] = useState(0);
    const [filterList, setFilterList] = useState([]);
    const [switchValue, setSwitchValue] = useState({
        status: false,
        product: false,
        diamond: false
    });
    const [selectedFilter, setSelectedFilter] = useState<any>({})
    const [filterMasterList, setFilterMasterList] = useState<Record<string, any>>({});
    const [expanded, setExpanded] = useState<number[]>([]);
    const [mode, setMode] = useState<FilterItemScope.Product | FilterItemScope.Diamond>(FilterItemScope.Product);
    const [selectedAll, setSelectedAll] = useState<boolean>(false);
    const [selectedFilterType, setSelectedFilterType] = useState<FilterType>(FilterType.Multiple);
    const [open, setOpen] = useState(false);
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledEdit } = usePermissions(currentpath)

    // ---- API ----
    const getFilterSetting = async () => {
        try {
            const data = await GET_FILTER_SETTING({ no_pagination: 1 });
            if (data.code === 200 || data.code === "200") {
                setFilterList(data?.data)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }
    const getFilterMasterList = async () => {
        try {
            const data = await GET_FILTER_MASTER_LIST();
            if (data.code === 200 || data.code === "200") {
                setFilterMasterList(data?.data)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }
    const updateFilterSetting = async (id: string, data: any) => {
        try {
            const res = await UPDATE_FILTER_SETTING(id, data);
            if (res.code === 200 || res.code === "200") {
                getFilterSetting();
                setOpen(false);
                toast.success(res.message);
            } else {
                getFilterSetting();

                return toast.error(res.data.message);
            }
        } catch (e: any) {
            getFilterSetting();
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    // ---- API constant ----
    const visibleTabs = tabsData.filter(tab => filterList.map((f: any) => f.key).includes(tab.key));
    const selectedMasterData = selectedFilter?.key === FilterMasterKey.Gender ? genderData : filterMasterList[selectedFilter?.key];
    selectedMasterData?.forEach((item: any) => {
        if (!item.parent_id) {
            item.parent_id = null
        }
        if (selectedFilter?.selected_value?.map((value: any) => value.id).includes(item.id)) {
            item.item_scope = selectedFilter?.selected_value?.find((value: any) => value.id === item.id).item_scope
        }
    })
    const showSelectAll = !(selectedFilter?.key === FilterMasterKey.DiamondWeight || selectedFilter?.key === FilterMasterKey.Price);

    // ---- use Effect ----
    useEffect(() => {
        getFilterSetting()
        getFilterMasterList()
    }, [])

    useEffect(() => {
        if (filterList.length > 0 && visibleTabs.length > 0) {
            const selectedKey = visibleTabs[tabIndex]?.key;
            const findFilter: any = filterList.find((item: any) => item.key === selectedKey);

            if (findFilter) {
                setSelectedFilter(findFilter);
                setSelectedFilterType(findFilter?.filter_select_type);
                setSwitchValue({
                    status: findFilter.is_active === "1",
                    product: findFilter.item_scope === "both" || findFilter.item_scope === "product",
                    diamond: findFilter.item_scope === "both" || findFilter.item_scope === "diamond"
                });
            }
        }
    }, [filterList, tabIndex]);

    useEffect(() => {
        if (selectedFilter?.selected_value?.length > 0 && selectedMasterData?.length > 0) {
            const allSelected = selectedMasterData.every((item: any) =>
                selectedFilter.selected_value.some(
                    (value: any) =>
                        value.id === item.id &&
                        (value.item_scope === mode || value.item_scope === FilterItemScope.Both)
                )
            );

            setSelectedAll(allSelected);
        } else {
            setSelectedAll(false);
        }
    }, [selectedFilter, selectedMasterData, mode]);

    // ---- function ----
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabIndex(newValue);
    };

    const handleScopeToggle = (type: FilterItemScope.Product | FilterItemScope.Diamond) => {
        const newSwitchState = {
            ...switchValue,
            [type]: !switchValue[type]
        };

        let item_scope = '';
        if (newSwitchState.product && newSwitchState.diamond) {
            item_scope = FilterItemScope.Both;
        } else if (newSwitchState.product) {
            item_scope = FilterItemScope.Product;
        } else if (newSwitchState.diamond) {
            item_scope = FilterItemScope.Diamond;
        } else {
            item_scope = FilterItemScope.None;
        }

        setSwitchValue(newSwitchState);

        updateFilterSetting(selectedFilter?.id, {
            item_scope,
            name: selectedFilter?.name,
            key: selectedFilter?.key,
            filter_select_type: selectedFilter?.filter_select_type,
            selected_value: selectedFilter?.selected_value ?? []
        });
    };

    const handleToggleExpand = (id: number) => {
        setExpanded(prev =>
            prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
        );
    };

    const updateSelectedValuesWithScope = (
        item: any,
        itemScope: string,
        selectedValues: any[],
        allItems: any[],
        filterType: string,
        filterSecondType: string
    ) => {
        let newScope: string;
        if (itemScope === filterType) {
            newScope = FilterItemScope.None;
        } else if (itemScope === filterSecondType) {
            newScope = FilterItemScope.Both;
        } else if (itemScope === FilterItemScope.Both) {
            newScope = filterSecondType;
        } else {
            newScope = filterType;
        }

        const upsert = (id: number) => {
            const existing = selectedValues.find((v: any) => v.id === id);
            if (existing) {
                existing.item_scope = newScope;
            } else {
                selectedValues.push({ id, item_scope: newScope });
            }
        };

        const updateParents = (current: any) => {
            if (!current) return;
            upsert(current.id);

            if ((newScope === filterType || newScope === FilterItemScope.Both) && current.parent_id) {
                const parent = allItems.find((i: any) => i.id === current.parent_id);
                if (parent) updateParents(parent);
            }
        };

        const updateChildren = (currentId: number) => {
            const children = allItems.filter((i: any) => i.parent_id === currentId);
            children.forEach(child => {
                const existing = selectedValues.find((v: any) => v.id === child.id);
                if (existing) {
                    existing.item_scope = newScope;
                } else {
                    selectedValues.push({ id: child.id, item_scope: newScope });
                }
                updateChildren(child.id);
            });
        };

        updateParents(item);

        if (newScope === filterSecondType || newScope === FilterItemScope.None) {
            updateChildren(item.id);
        }
    };

    const renderTree = (items: any[], parentId: number | null = null) => {
        return items
            .filter(item => item.parent_id === parentId)
            .map((item) => {
                const hasChildren = items.some(child => child.parent_id === item.id);
                const isExpanded = expanded.includes(item.id);
                const itemScope = item.item_scope;

                return (
                    <Box key={item.id} sx={{ ml: parentId ? 9 : 0, mt: parentId ? 0 : 1, "& :hover": { bgcolor: isExpanded ? "" : "#F5F5F5" } }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                borderBottom: parentId ? 0 : 1,
                                borderColor: 'divider'
                            }}
                        >
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                {hasChildren && (
                                    <IconButton onClick={() => handleToggleExpand(item.id)} size="small">
                                        {isExpanded ? <ExpandLess /> : <ExpandMore />}
                                    </IconButton>
                                )}
                                <Label16Regular>{item.name}</Label16Regular>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                {mode === FilterItemScope.Product &&
                                    <Switch
                                        disabled={isDisabledEdit}
                                        checked={itemScope === FilterItemScope.Product || itemScope === FilterItemScope.Both}
                                        onChange={() => {
                                            const selectedValues = selectedFilter?.selected_value || [];

                                            updateSelectedValuesWithScope(item, itemScope, selectedValues, selectedMasterData, FilterItemScope.Product, FilterItemScope.Diamond);

                                            updateFilterSetting(selectedFilter?.id, {
                                                item_scope: selectedFilter?.item_scope,
                                                name: selectedFilter?.name,
                                                key: selectedFilter?.key,
                                                filter_select_type: selectedFilter?.filter_select_type,
                                                selected_value: selectedValues
                                            });
                                        }}
                                    />
                                }
                                {mode === FilterItemScope.Diamond &&
                                    <Switch
                                        disabled={isDisabledEdit}
                                        checked={itemScope === FilterItemScope.Diamond || itemScope === FilterItemScope.Both}
                                        onChange={() => {
                                            const selectedValues = selectedFilter?.selected_value || [];

                                            let newScope;
                                            if (itemScope === FilterItemScope.Diamond) {
                                                newScope = "none";
                                            } else if (itemScope === FilterItemScope.Product) {
                                                newScope = FilterItemScope.Both;
                                            } else if (itemScope === FilterItemScope.Both) {
                                                newScope = FilterItemScope.Product;
                                            } else {
                                                newScope = FilterItemScope.Diamond;
                                            }

                                            updateSelectedValuesWithScope(item, itemScope, selectedValues, selectedMasterData, FilterItemScope.Diamond, FilterItemScope.Product);

                                            updateFilterSetting(selectedFilter?.id, {
                                                item_scope: selectedFilter?.item_scope,
                                                name: selectedFilter?.name,
                                                key: selectedFilter?.key,
                                                filter_select_type: selectedFilter?.filter_select_type,
                                                selected_value: selectedValues
                                            });
                                        }}
                                    />
                                }
                            </Box>
                        </Box>

                        {
                            hasChildren && (
                                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                    {renderTree(items, item.id)}
                                </Collapse>
                            )
                        }
                    </Box >
                );
            });
    };

    const handleSelectAll = (isSelected: boolean, scop: FilterItemScope) => {

        setExpanded(selectedMasterData?.map((item: any) => item.id));

        const selectedValues = selectedMasterData.map((item: any) => {

            let newScope: FilterItemScope = isSelected ? mode : FilterItemScope.None;

            const reverseScope = scop === FilterItemScope.Product ? FilterItemScope.Diamond : FilterItemScope.Product;

            if (!isSelected && item.item_scope === FilterItemScope.Both) {
                newScope = reverseScope;
            }
            if (isSelected && item.item_scope === reverseScope) {
                newScope = FilterItemScope.Both;
            }

            return {
                id: item.id,
                item_scope: newScope,
            }
        })

        updateFilterSetting(selectedFilter?.id, {
            item_scope: selectedFilter?.item_scope,
            name: selectedFilter?.name,
            key: selectedFilter?.key,
            filter_select_type: selectedFilter?.filter_select_type,
            selected_value: selectedValues,
        });
    };

    const handleFilterType = (event: SelectChangeEvent) => {
        updateFilterSetting(selectedFilter?.id, {
            item_scope: selectedFilter?.item_scope,
            name: selectedFilter?.name,
            key: selectedFilter?.key,
            filter_select_type: event.target.value,
            selected_value: selectedFilter?.selected_value,
        });
    };

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const rangeFilter = [FilterMasterKey.Price, FilterMasterKey.DiamondWeight]
    const allType = [FilterMasterKey.cut, FilterMasterKey.DiamondColor, FilterMasterKey.DiamondClarity]
    const single = [FilterMasterKey.MetalTone]

    const typeObject = rangeFilter.includes(selectedFilter?.key)
        ? FilterTypeRange
        : single.includes(selectedFilter?.key)
            ? FilterTypeSingle
            : allType.includes(selectedFilter?.key)
                ? FilterType
                : FilterTypeWithoutRange

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='h1' className='MuiCardHeader-title'>
                    Filter Setting
                </Typography>
                <ProductDiamondSwitch value={mode} onChange={setMode} />
            </Box>

            {filterList && filterList?.length > 0 && <Grid container sx={{ minHeight: 520, my: '2.5rem' }}>
                <Grid item xs={12} lg={3} sx={{ borderRight: 1, borderColor: 'divider' }}>
                    <Tabs
                        orientation="vertical"
                        variant="scrollable"
                        value={tabIndex}
                        onChange={handleChange}
                        aria-label="Vertical tabs example"
                        sx={{
                            marginRight: 0, border: 0,
                            "& .MuiButtonBase-root": {
                                textAlign: 'left',
                                alignItems: 'start'
                            },
                            "& .MuiTabs-flexContainer": {
                                p: 5
                            }
                        }}
                    >
                        {
                            visibleTabs.map(tab => {
                                return (
                                    <Tab
                                        key={tab.id}
                                        label={tab.name}
                                        {...a11yProps(tab.id)}
                                    />
                                )
                            })
                        }
                    </Tabs>
                </Grid>
                <Grid item xs={12} lg={9}>
                    <TabPanel value={tabIndex} index={tabIndex}>
                        <Box sx={{ px: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider', alignItems: 'center' }}>
                                <H5Bold sx={{ textTransform: 'capitalize' }}>
                                    {selectedFilter?.name}
                                </H5Bold>
                                <Box sx={{ display: 'flex', gap: 4 }}>
                                    <Box>
                                        <InputFieldWrapper label='Select Filter Type'>
                                            <Select
                                                disabled={isDisabledEdit}
                                                value={selectedFilterType}
                                                size='small'
                                                onChange={handleFilterType}
                                            >
                                                {
                                                    Object.values(typeObject).map((item: any) => {
                                                        return (
                                                            <MenuItem value={item} sx={{ textTransform: 'capitalize' }}>{item}</MenuItem>
                                                        )
                                                    })
                                                }
                                            </Select>
                                        </InputFieldWrapper>
                                    </Box>
                                    {showSelectAll && <Box>
                                        <InputFieldWrapper label='Select All'>
                                            <Switch
                                                disabled={isDisabledEdit}
                                                checked={selectedAll}
                                                onChange={(e) => handleSelectAll(e.target.checked, mode)}
                                            />
                                        </InputFieldWrapper>
                                    </Box>}
                                    <Box sx={{ display: 'flex', gap: 2 }}>
                                        {mode === FilterItemScope.Product && <InputFieldWrapper label='Product'>
                                            <Switch
                                                disabled={isDisabledEdit}
                                                checked={switchValue.product}
                                                onChange={() => {
                                                    if (switchValue.product) {
                                                        handleClickOpen()
                                                    } else {
                                                        handleScopeToggle(mode)
                                                    }
                                                }}
                                            />
                                        </InputFieldWrapper>}
                                        {mode === FilterItemScope.Diamond && <InputFieldWrapper label='Diamond'>
                                            <Switch
                                                disabled={isDisabledEdit}
                                                checked={switchValue.diamond}
                                                onChange={() => {
                                                    if (switchValue.diamond) {
                                                        handleClickOpen()
                                                    } else {
                                                        handleScopeToggle(mode)
                                                    }
                                                }}
                                            />
                                        </InputFieldWrapper>}
                                    </Box>
                                </Box>
                            </Box>
                            <Box>
                                {selectedMasterData && selectedMasterData.length > 0 && renderTree(selectedMasterData)}
                            </Box>
                        </Box>
                    </TabPanel>
                </Grid>
            </Grid>}
            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby="confirmation-dialog-title"
                aria-describedby="confirmation-dialog-description"
            >
                <DialogContent>
                    <Box display={"flex"} gap={2} alignItems={"flex-start"}>
                        <NoFilterIcon size='30' />
                        <Box>
                            <H6 id="confirmation-dialog-description" sx={{ textAlign: "center" }}>
                                Are You sure you want disable this filter from {mode} ?
                            </H6>
                            <PrimaryLabel>
                                If you do that then you will not able to use this filter in {mode}
                            </PrimaryLabel>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <WebButton sx={{ border: '1px solid red' }} fontColor='red' onClick={handleClose} autoFocus>No</WebButton>
                    <WebButton sx={{ background: 'black', ":hover": { background: 'lightgrey' } }} onClick={() => handleScopeToggle(mode)}>
                        Yes
                    </WebButton>
                </DialogActions>
            </Dialog>
        </Box >
    )
}

export default FilterSetting
