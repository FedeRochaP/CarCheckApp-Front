import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { StyleSheet, TouchableOpacity, TouchableOpacityProps, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from './themed-text';

interface Props extends TouchableOpacityProps {
	label: string;
	icon?: string;
	variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
	size?: 'sm' | 'md' | 'lg';
}

export function AppButton({
	label,
	icon,
	variant = 'primary',
	size = 'md',
	style,
	disabled,
	...rest
}: Props) {
	const scheme = useColorScheme() ?? 'light';
	const colors = Colors[scheme];

	const bgColor = {
		primary: colors.tint,
		secondary: colors.border,
		danger: colors.danger,
		ghost: 'transparent',
	}[variant];

	const textColor = {
		primary: '#fff',
		secondary: colors.text,
		danger: '#fff',
		ghost: colors.tint,
	}[variant];

	const padding = { sm: 8, md: 12, lg: 16 }[size];
	const fontSize = { sm: 13, md: 15, lg: 17 }[size];

	return (
		<TouchableOpacity
			style={[
				styles.base,
				{ backgroundColor: bgColor, paddingVertical: padding, paddingHorizontal: padding + 8 },
				variant === 'ghost' && styles.ghost,
				disabled && styles.disabled,
				style,
			]}
			disabled={disabled}
			activeOpacity={0.75}
			{...rest}
		>
			{icon && (
				<MaterialCommunityIcons
					name={icon as any}
					size={fontSize + 2}
					color={textColor}
					style={styles.icon}
				/>
			)}
			<View>
				<ThemedText style={{ color: textColor, fontSize, fontWeight: '600' }}>{label}</ThemedText>
			</View>
		</TouchableOpacity>
	);
}

const styles = StyleSheet.create({
	base: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: 10,
	},
	ghost: {
		borderWidth: 0,
	},
	icon: {
		marginRight: 6,
	},
	disabled: {
		opacity: 0.45,
	},
});
