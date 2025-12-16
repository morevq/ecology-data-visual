import pandas as pd
import numpy as np

def analyze_dataset(filename, df, dataset_name):
    """Анализ датасета и возврат статистики"""
    print(f"\n{'-'*60}")
    print(f"Анализ датасета: {dataset_name} ({filename})")
    
    # Основная информация
    print(f"Размер данных: {df.shape[0]} строк, {df.shape[1]} столбцов")
    
    # Количество уникальных стран
    country_col = None
    for col in df.columns:
        if 'country' in col.lower() or 'страна' in col.lower():
            country_col = col
            break
    
    if country_col:
        unique_countries = df[country_col].nunique()
        print(f"Уникальных стран: {unique_countries}")
    
    # Пропуски
    print("\nПропуски в данных:")
    missing_stats = df.isnull().sum()
    missing_percent = (missing_stats / len(df) * 100).round(2)
    
    for col in df.columns:
        missing_count = missing_stats[col]
        missing_pct = missing_percent[col]
        if missing_count > 0:
            print(f"   {col}: {missing_count} пропусков ({missing_pct}%)")
        else:
            print(f"   {col}: нет пропусков")
    
    # Статистика для числовых колонок
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    if len(numeric_cols) > 0:
        print(f"\nСтатистика для {len(numeric_cols)} числовых колонок:")
        numeric_stats = df[numeric_cols].describe()
        print(numeric_stats.round(2))
    
    return {
        'filename': filename,
        'rows': df.shape[0],
        'columns': df.shape[1],
        'missing_total': missing_stats.sum(),
        'missing_percent': missing_percent.mean(),
        'numeric_cols': len(numeric_cols)
    }

def main():
    # Загрузка и анализ всех датасетов
    datasets_info = []
    
    try:
        # 1. Forest dataset
        forest_df = pd.read_csv('forest.csv')
        forest_info = analyze_dataset('forest.csv', forest_df, 'Лесной покров стран')
        datasets_info.append(forest_info)
        
        # 2. Air quality dataset (обработка пропусков "--")
        air_df = pd.read_csv('air.csv')
        air_df = air_df.replace('--', np.nan)
        # Конвертируем числовые колонки
        for col in air_df.columns[1:]:
            air_df[col] = pd.to_numeric(air_df[col], errors='coerce')
        air_info = analyze_dataset('air.csv', air_df, 'Качество воздуха по странам')
        datasets_info.append(air_info)
        
        # 3. Area dataset (обработка чисел с запятыми)
        area_df = pd.read_csv('area.csv')
        area_df['Sq_Km'] = area_df['Sq_Km'].str.replace(',', '').astype(float)
        area_info = analyze_dataset('area.csv', area_df, 'Площадь территорий')
        datasets_info.append(area_info)
        
        # 4. CO2 emissions dataset (обработка чисел с запятыми и процентов)
        co2_df = pd.read_csv('co2.csv')
        # Очищаем числовые колонки
        numeric_cols_co2 = ['CO2_emissions_tons_2022', 'Population_2022', 'Per_Capita']
        for col in numeric_cols_co2:
            if col in co2_df.columns:
                co2_df[col] = co2_df[col].astype(str).str.replace(',', '').str.replace('%', '')
                co2_df[col] = pd.to_numeric(co2_df[col], errors='coerce')
        co2_info = analyze_dataset('co2.csv', co2_df, 'Выбросы CO2 по странам')
        datasets_info.append(co2_info)
        
        # 5. EPI dataset
        epi_df = pd.read_csv('epi.csv')
        epi_info = analyze_dataset('epi.csv', epi_df, 'Индекс экологической эффективности')
        datasets_info.append(epi_info)
        
        # Сводная таблица по всем датасетам
        print(f"\n{'-'*80}")
        print("Сводная таблица по всем датасетам")
        print(f"{'-'*80}")
        
        summary_df = pd.DataFrame(datasets_info)
        summary_df['missing_percent'] = summary_df['missing_percent'].round(2)
        print(summary_df.to_string(index=False))
        
        # Выводы
        print(f"\n{'Выводы и наблюдения ':-^80}")
        print(f"• Всего проанализировано: {len(datasets_info)} датасетов")
        print(f"• Общее количество записей: {summary_df['rows'].sum():,}")
        print(f"• Средний размер датасета: {summary_df['rows'].mean():.0f} записей")
        print(f"• Самый большой датасет: {summary_df.loc[summary_df['rows'].idxmax(), 'filename']} ({summary_df['rows'].max()} записей)")
        print(f"• Средний процент пропусков: {summary_df['missing_percent'].mean():.1f}%")
        print(f"• Наибольшее количество числовых показателей: {summary_df['numeric_cols'].max()}")

    except Exception as e:
        print(f"Ошибка при анализе данных: {e}")

if __name__ == "__main__":
    main()