// Two real screens of Snapgredient with made-up food, without Firebase, an account or an AI. Put it in the app's lib/ and see ../snapgredient.py.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:hive_flutter/hive_flutter.dart';
import 'core/constants/app_constants.dart';
import 'core/theme/app_theme.dart';
import 'features/ingredient_detection/domain/entities/detected_ingredient_item.dart';
import 'features/ingredient_detection/domain/entities/detected_ingredients.dart';
import 'features/ingredient_detection/presentation/providers/ingredient_detection_provider.dart';
import 'features/ingredient_detection/presentation/screens/ingredient_detection_screen.dart';
import 'features/recipe_detail/presentation/screens/recipe_detail_screen.dart';
import 'shared/providers/app_state_provider.dart';

final now = DateTime(2025, 12, 17);
DetectedIngredientItem item(String name, String n, String? unit, String kind) => DetectedIngredientItem(name: name, quantity: n, unit: unit, quantityConfidence: QuantityConfidence.high, category: kind);

class Found extends IngredientDetection {
  @override
  IngredientDetectionState build() {
    final items = [
      item('Tomatoes', '4', null, 'vegetables'),
      item('Red pepper', '1', null, 'vegetables'),
      item('Yellow onion', '1', null, 'vegetables'),
      item('Spinach', '1', 'bag', 'vegetables'),
      item('Pasta', '400', 'g', 'grains'),
      item('Feta cheese', '150', 'g', 'dairy'),
    ];
    return IngredientDetectionState(detectedIngredients: DetectedIngredients(ingredients: [for (final i in items) i.name], detectedItems: items, imageId: 'shot', detectionTime: now, isManuallyEdited: false));
  }
}

final recipe = Recipe(
  id: 'shot', name: 'Tomato and Feta Pasta', description: 'Pasta in a warm sauce of tomato and red pepper, with spinach and feta.',
  ingredients: ['400 g pasta', '4 tomatoes, chopped', '1 red pepper, sliced', '1 yellow onion, sliced', '150 g feta cheese', '1 bag of spinach'],
  instructions: ['Boil the pasta in salted water and save a cup of the water.', 'Fry the onion and the pepper until soft, then add the tomatoes.', 'Stir in the spinach, the pasta and half of the feta.', 'Crumble the rest of the feta on top.'],
  prepTime: 10, cookTime: 20, difficulty: 'Easy', createdAt: now);

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();
  await Hive.openBox(AppConstants.hiveRecipeBox);
  await Hive.openBox(AppConstants.hivePreferencesBox);
  final list = Uri.base.queryParameters['screen'] == 'ingredients';
  runApp(ProviderScope(
    overrides: [ingredientDetectionProvider.overrideWith(Found.new)],
    child: MaterialApp(debugShowCheckedModeBanner: false, theme: AppTheme.lightTheme, home: list ? const IngredientDetectionScreen(isPantryMode: true) : RecipeDetailScreen(recipe: recipe)),
  ));
}
