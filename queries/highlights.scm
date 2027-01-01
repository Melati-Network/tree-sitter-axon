; Keywords
[
  "pub" "fn" "let" "var" "struct" "value" "enum" "trait" "impl" "cap" "type"
  "if" "else" "match" "for" "in" "while" "return" "break" "continue"
  "extern" "import" "as" "self"
] @keyword

; Attributes
(attribute) @attribute

; Capability types
[
  "SysCaps" "OutCap" "ErrCap" "InCap" "FsReadCap" "FsCap"
  "NetCap" "EnvCap" "ClockCap" "FfiCap" "GpuCap" "SpawnCap"
  "MmioCap" "AsmCap"
] @type.builtin

; Primitive and built-in container types
[
  "Int" "i32" "i64" "u8" "u32" "u64" "f32" "f64"
  "Float" "Bool" "Str" "Void" "Vec2" "Vec4"
  "FrameArena" "Buffer" "Weak" "Opt" "Res" "List" "Map" "Ptr"
] @type.builtin

; Declarations
(function_decl name: (identifier) @function)
(trait_method_sig name: (identifier) @function)
(struct_decl name: (identifier) @type)
(enum_decl name: (identifier) @type)
(trait_decl name: (identifier) @type)
(cap_decl name: (identifier) @type)
(type_alias name: (identifier) @type)
(param name: (identifier) @variable.parameter)
(field_decl name: (identifier) @property)

; Literals & comments
(line_comment) @comment
(block_comment) @comment
(string_literal) @string
(number_literal) @number
(boolean_literal) @constant.builtin
